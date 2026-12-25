import { describe, expect, test } from "bun:test";
import { fileResponses } from "@/shared-kernel/modules/http/file-responses";

const content = () => new Blob(["a;b"]).stream();

describe("file responses", () => {
  test("a download streams the content as an attachment", async () => {
    const response = fileResponses.download({
      content: content(),
      name: "laporan März.csv",
      type: "text/csv",
    });

    const disposition = response.headers.get("content-disposition");

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/csv");
    expect(disposition).toBe("attachment; filename*=UTF-8''laporan%20M%C3%A4rz.csv");
    expect(await response.text()).toBe("a;b");
  });

  test("an inline file without a type is binary and is not sniffed", () => {
    const response = fileResponses.inline({ content: content(), name: "a.bin" });

    expect(response.headers.get("content-type")).toBe("application/octet-stream");
    expect(response.headers.get("content-disposition")).toStartWith("inline;");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  });
});
