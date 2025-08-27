# Debugging

Bundle sizes for affected projects are automatically posted to each PR.

If a bundle size looks too large, you can analyze a project with

```sh
nx build <project-name> -- --mode analyze
```
