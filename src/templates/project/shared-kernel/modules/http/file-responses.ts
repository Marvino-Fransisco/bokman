import {
  ATTACHMENT_DISPOSITION,
  BINARY_CONTENT_TYPE,
  INLINE_DISPOSITION,
} from "./constants/reply";

export type FileReply = {
  readonly content: ReadableStream<Uint8Array> | Blob;
  readonly name: string;
  readonly type?: string;
};

const toResponse = (file: FileReply, disposition: string): Response =>
  new Response(file.content, {
    headers: {
      "content-type": file.type ?? BINARY_CONTENT_TYPE,
      "content-disposition": `${disposition}; filename*=UTF-8''${encodeURIComponent(file.name)}`,
      "x-content-type-options": "nosniff",
    },
  });

export const fileResponses = {
  download: (file: FileReply): Response => toResponse(file, ATTACHMENT_DISPOSITION),
  inline: (file: FileReply): Response => toResponse(file, INLINE_DISPOSITION),
};
