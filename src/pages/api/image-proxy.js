export default async function handler(req, res) {
  try {
    const { url } = req.query;

    if (!url) {
      return res.status(400).send("URL missing");
    }

    const response = await fetch(url);

    if (!response.ok) {
      return res.status(500).send("Failed to fetch image");
    }

    const contentType = response.headers.get("content-type") || "image/jpeg";

    const arrayBuffer = await response.arrayBuffer();

    res.setHeader("Content-Type", contentType);
    res.setHeader("Access-Control-Allow-Origin", "*");

    res.send(Buffer.from(arrayBuffer));
  } catch (err) {
    console.error(err);
    res.status(500).send("Proxy error");
  }
}
