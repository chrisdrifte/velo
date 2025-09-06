import type { Locator, Page } from '@playwright/test';

/**
 * Find the button whose accessible name equals `clickableText` that is most
 * closely *associated* (by DOM proximity) with the given surrounding text
 * `withinText`.
 *
 * This intentionally avoids relying on IDs, `for`/`aria-labelledby`, or a
 * specific HTML structure. Association is computed purely from the DOM tree:
 *
 * How it works
 * ------------
 * 1) Candidates: query all elements exposed with role="button" whose accessible
 *    name equals `clickableText` (`page.getByRole('button', { name: clickableText })`).
 * 2) Context anchors: traverse all text nodes in `document.body`; for each, take
 *    its parent element if it is visible *and* the text node’s content (with
 *    collapsed whitespace) is an exact string match to `withinText`.
 * 3) Scoring: for each visible candidate, compute the depth (from the root) of
 *    the Lowest Common Ancestor (LCA) between the candidate and each context
 *    anchor; the candidate’s score is the maximum such depth. A deeper LCA
 *    means the button and text live under a tighter shared container, i.e.,
 *    they are more likely to be associated. Invisible candidates or the absence
 *    of any matching context anchors yield a score of -1.
 * 4) Selection: return the candidate with the highest score; throw if no
 *    candidate can be associated.
 *
 * Notes
 * -----
 * - Visibility checks ensure we only consider rendered elements (non-zero size,
 *   not `display:none` / `visibility:hidden`).
 * - The comparison normalizes the DOM text (collapses whitespace) but does not
 *   alter `withinText`; supply the exact string you expect to see.
 * - This is proximity-based only; it does not use semantics beyond the role and
 *   accessible name for the clickable itself.
 */
export async function getAssociatedButton(
  page: Page,
  clickableText: string,
  withinText: string,
): Promise<Locator> {
  const candidates: Locator = page.getByRole('button', { name: clickableText });
  const count = await candidates.count();
  if (count === 0) {
    throw new Error(`No visible element found with text "${clickableText}".`);
  }

  let bestIndex = -1;
  let bestScore = -1;

  for (let i = 0; i < count; i++) {
    const score = await candidates.nth(i).evaluate((node, target) => {
      const norm = (s: string | null) => (s ?? '').replace(/\s+/g, ' ').trim();
      const isVisible = (el: Element | null) => {
        if (!el) return false;
        const style = window.getComputedStyle(el as Element);
        const rect = (el as Element).getBoundingClientRect();
        return (
          style &&
          style.visibility !== 'hidden' &&
          style.display !== 'none' &&
          rect.width > 0 &&
          rect.height > 0
        );
      };

      // Collect parent elements of text nodes that exactly equal target.
      const withinParents: Element[] = [];
      const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let tn: Node | null;
      while ((tn = tw.nextNode())) {
        if (!tn.parentElement) continue;
        const txt = norm(tn.textContent);
        if (txt === target && isVisible(tn.parentElement)) {
          withinParents.push(tn.parentElement);
        }
      }
      if (withinParents.length === 0) return -1;

      // If the clickable itself isn’t visible, deprioritize.
      const clickable = node as Element;
      if (!isVisible(clickable)) return -1;

      // Compute depth from root for any element.
      const depthOf = (el: Element | null) => {
        let d = 0;
        while (el && el !== document.documentElement) {
          d++;
          el = el.parentElement!;
        }
        return d;
      };

      const ancestorSetWithDepth = (el: Element) => {
        const map = new Map<Element, number>();
        let d = 0;
        let cur: Element | null = el;
        while (cur) {
          map.set(cur, d++);
          cur = cur.parentElement!;
        }
        return map;
      };

      // Score = depth of the Lowest Common Ancestor (deeper = more closely associated)
      const scoreAgainst = (a: Element, b: Element) => {
        const aAnc = ancestorSetWithDepth(a);
        let cur: Element | null = b;
        let best = -1;
        while (cur) {
          if (aAnc.has(cur)) {
            // Convert to absolute depth from root (larger is deeper)
            const depth = depthOf(cur);
            if (depth > best) best = depth;
          }
          cur = cur.parentElement!;
        }
        return best;
      };

      // Best score vs any target occurrence
      let best = -1;
      for (const tgt of withinParents) {
        const s = scoreAgainst(clickable, tgt);
        if (s > best) best = s;
      }
      return best;
    }, withinText);

    if (score > bestScore) {
      bestScore = score;
      bestIndex = i;
    }
  }

  if (bestIndex < 0) {
    throw new Error(
      `Could not associate "${clickableText}" with "${withinText}" using text-only proximity.`,
    );
  }

  return candidates.nth(bestIndex);
}
