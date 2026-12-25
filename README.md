# Pulse

Explore sales by market and export filtered data.

[Live demo](https://carlosrcardoza.uk/labs/pulse/) · [Portfolio](https://carlosrcardoza.uk/#labs) · English / Español

## Try it

Pick East and Q2, compare order value and revenue, then export the filtered rows as CSV.

Deterministic synthetic sales across three regions and twelve months. No external customer data.

## En español

Explora ventas por región y exporta los datos filtrados. Selecciona Este y T2. Deben quedar tres meses en el gráfico y tres filas en el archivo, además de la cabecera.

## Run locally

Requires JDK 21. Run from the repository root.

```sh
javac --release 21 -encoding UTF-8 Labs.java
java Labs 8090
```

Open [127.0.0.1:8090](http://127.0.0.1:8090/). The server binds to loopback. The UI uses native browser JavaScript, HTML and CSS.

## Browser test

Keep the server running. In a second terminal with Node.js 20+ run

```sh
npm install --no-save playwright-core@1.60.0
npx playwright-core install chromium
node test.cjs
```

The test exercises the primary workflow and checks English, Spanish, persistence of the language preference and mobile layout. Set `CHROME` to use an installed Chromium executable.
