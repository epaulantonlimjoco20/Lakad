import { build, context } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const options = {
  entryPoints: ["src/start.tsx"],
  outfile: "dist/bundle.js",
  bundle: true,
  minify: true,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  loader: { ".svg": "dataurl" },
  write: false,
  plugins: [
    {
      name: "standalone",
      setup(api) {
        api.onResolve({ filter: /^\.\/page$/ }, (args) => ({
          path: args.resolveDir + "/page.tsx",
          watchFiles: ["src/style.css", "src/template.html"].map(
            (f) => process.cwd() + "/" + f,
          ),
        }));
        api.onEnd((result) => {
          if (result.errors.length) return;
          const read = (file) => readFileSync("src/" + file, "utf8");
          const html = read("template.html")
            .replace("/*styles*/", () => read("style.css"))
            .replace("/*bundle*/", () =>
              result.outputFiles[0].text.replaceAll("</script", "<\\/script"),
            );
          mkdirSync("dist", { recursive: true });
          writeFileSync("dist/index.html", html);
          console.log("Built dist/index.html");
        });
      },
    },
  ],
};
if (process.argv.includes("--dev")) {
  const ctx = await context(options);
  await ctx.watch();
  await ctx.serve({ host: "127.0.0.1", port: 5173, servedir: "dist" });
  console.log("http://127.0.0.1:5173");
} else await build(options);
