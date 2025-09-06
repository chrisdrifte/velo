import type { Locator, Page } from '@playwright/test';

/**
 * Find the textbox-like control (input/textarea/contenteditable/role=textbox)
 * that is most closely associated (by DOM proximity) with the given label text.
 *
 * Matching is done by:
 *  - normalizing all text nodes and finding those that exactly equal `labelText`
 *  - scoring each visible candidate by the depth of its Lowest Common Ancestor
 *    with any matching text node's parent (deeper == more associated)
 *  - adding a bonus if both the text and the candidate live under the same <label>
 *
 * Throws if no association can be made.
 */
export async function getAssociatedTextbox(
  page: Page,
  labelText: string,
): Promise<Locator> {
  // Candidate "textbox-ish" controls.
  const candidates = page.locator(
    [
      'textarea',
      'input:not([type])',
      'input[type="text" i]',
      'input[type="search" i]',
      'input[type="email" i]',
      'input[type="url" i]',
      'input[type="tel" i]',
      'input[type="password" i]',
      'input[type="number" i]',
      'input[type="date" i]',
      'input[type="time" i]',
      'input[type="datetime-local" i]',
      'input[type="month" i]',
      'input[type="week" i]',
      '[role="textbox"]',
      '[contenteditable="true"]',
      '[contenteditable=""]',
    ].join(', '),
  );

  const count = await candidates.count();
  if (count === 0) {
    throw new Error('No textbox-like elements found on the page.');
  }

  let bestIndex = -1;
  let bestScore = -1;

  for (let i = 0; i < count; i++) {
    const score = await candidates.nth(i).evaluate((node, target) => {
      const norm = (s: string | null) => (s ?? '').replace(/\s+/g, ' ').trim();

      const isVisible = (el: Element | null) => {
        if (!el) return false;
        const style = window.getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return (
          style &&
          style.visibility !== 'hidden' &&
          style.display !== 'none' &&
          rect.width > 0 &&
          rect.height > 0
        );
      };

      // Collect parents of text nodes that exactly equal the target.
      const withinParents: Element[] = [];
      const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let tn: Node | null;
      while ((tn = tw.nextNode())) {
        const parent = tn.parentElement;
        if (!parent) continue;
        if (norm(tn.textContent) === norm(target) && isVisible(parent)) {
          withinParents.push(parent);
        }
      }
      if (withinParents.length === 0) return -1;

      const candidate = node as Element;
      if (!isVisible(candidate)) return -1;

      const depthOf = (el: Element | null) => {
        let d = 0;
        while (el && el !== document.documentElement) {
          d++;
          el = el.parentElement;
        }
        return d;
      };

      const ancestorSetWithDepth = (el: Element) => {
        const map = new Map<Element, number>();
        let d = 0;
        let cur: Element | null = el;
        while (cur) {
          map.set(cur, d++);
          cur = cur.parentElement;
        }
        return map;
      };

      const lowestCommonAncestorDepth = (a: Element, b: Element) => {
        const aAnc = ancestorSetWithDepth(a);
        let cur: Element | null = b;
        let best = -1;
        while (cur) {
          if (aAnc.has(cur)) {
            const depth = depthOf(cur);
            if (depth > best) best = depth;
          }
          cur = cur.parentElement;
        }
        return best; // absolute depth from root; larger means closer association
      };

      const findLabelAncestor = (el: Element | null): Element | null => {
        let cur: Element | null = el;
        while (cur) {
          if (cur.tagName?.toLowerCase?.() === 'label') return cur;
          cur = cur.parentElement;
        }
        return null;
      };

      // Base score: best LCA depth vs any occurrence of the target text.
      let best = -1;
      let bonus = 0;

      const candidateLabel = findLabelAncestor(candidate);

      for (const tgtParent of withinParents) {
        const s = lowestCommonAncestorDepth(candidate, tgtParent);
        if (s > best) best = s;

        // Bonus if both are inside the same <label>.
        const tgtLabel = findLabelAncestor(tgtParent);
        if (tgtLabel && candidateLabel && tgtLabel === candidateLabel) {
          // Big boost when wrapped by the same <label>.
          bonus = Math.max(bonus, 1000);
        }
      }

      return best < 0 ? -1 : best + bonus;
    }, labelText);

    if (score > bestScore) {
      bestScore = score;
      bestIndex = i;
    }
  }

  if (bestIndex < 0) {
    throw new Error(
      `Could not associate a textbox with label text "${labelText}" using proximity.`,
    );
  }

  return candidates.nth(bestIndex);
}
