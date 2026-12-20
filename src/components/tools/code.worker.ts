import { processCode } from "./process-code";
self.onmessage = async (e) => {
  try {
    const text = await processCode(e.data);
    if (text.length > 5000000)
      throw Error("Result exceeds 5 million characters.");
    self.postMessage({ text });
  } catch (e) {
    self.postMessage({
      error: e instanceof Error ? e.message : "Invalid input",
    });
  }
};
