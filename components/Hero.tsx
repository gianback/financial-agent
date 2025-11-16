"use client";

import { Input } from "@/components/ui/input";
import { Button } from "./ui/button";
import { FormEvent, useState } from "react";
import { getResponse } from "@/services/get-response";
import { Spinner } from "@/components/ui/spinner";
export function Hero() {
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<string>("");
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);

    const prompt = `${formData.get("prompt")}`;

    try {
      setResult("");
      setLoading(true);
      await getResponse({
        body: prompt,
        onChunk: (chunk) => setResult((prev) => prev + chunk),
      });
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="px-4 max-w-3xl mx-auto">
      <h1 className="text-center mb-20 text-3xl font-bold">
        Asistente de Finanzas MarIA
      </h1>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Input type="text" name="prompt" placeholder="Consulta..." />
        {loading && <Spinner className="mx-auto" />}
        <Button className="w-full" disabled={loading} type="submit">
          Enviar
        </Button>
      </form>

      {result && (
        <pre style={{ whiteSpace: "pre-wrap", marginTop: 16 }}>{result}</pre>
      )}
    </div>
  );
}
