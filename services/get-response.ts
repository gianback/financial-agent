interface Props {
  body: string;
  onChunk: (chunk: string) => void;
}
export async function getResponse({ body, onChunk }: Props) {
  const response = await fetch("/api/get-text", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prompt: body }),
  });

  if (!response.ok) {
    throw new Error(response.statusText);
  }

  if (!response.body) {
    throw new Error("La respuesta no tiene body (no hay stream disponible)");
  }

  const reader = response.body?.getReader();

  const decoder = new TextDecoder();

  if (!reader) throw new Error("No se pudo leer el body de la respuesta");

  while (true) {
    const { done, value } = await reader.read();

    if (done) break;

    const chunkValue = decoder.decode(value, { stream: true });

    onChunk(chunkValue);
  }
}
