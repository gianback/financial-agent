import { envs } from "@/utils/envs";

export async function getCurrencies() {
  try {
    const response = await fetch("https://api.currencyapi.com/v3/latest", {
      method: "GET",
      headers: {
        apikey: envs.CURRENCY_API_KEY!,
      },
    });

    const { data } = await response.json();

    return data;
  } catch (error) {
    throw new Error("Error al obtener las monedas");
  }
}
