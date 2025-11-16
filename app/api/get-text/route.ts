import { tool, Experimental_Agent as Agent, stepCountIs } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { z } from "zod";
import { getCurrencies } from "@/services/currencyapi";
import { envs } from "@/utils/envs";

const openai = createOpenAI({
  apiKey: envs.OPENAI_API_KEY,
});

//schemas

const loanPaymentSchema = z.object({
  loanAmount: z.number().describe("Monto del préstamo"),
  interestRate: z.number().describe("Tasa de interés"),
  loanTerm: z.number().describe("Plazo del préstamo en meses"),
});

const converteCurrencySchema = z.object({
  amount: z.number().describe("Cantidad a convertir"),
  from: z.string().describe("Código de moneda de la moneda de origen"),
  to: z.string().describe("Código de moneda de la moneda de destino"),
});

const MODEL = openai("gpt-5-mini");

const calculateLoanPaymentTool = tool({
  inputSchema: loanPaymentSchema,
  description: "Calcula el pago mensual de un préstamo",
  execute: async (input: z.infer<typeof loanPaymentSchema>) => {
    const { interestRate, loanAmount, loanTerm } = input;

    const monthlyInterestRate = interestRate / 100 / 12;
    const monthlyPayment =
      (loanAmount * monthlyInterestRate) /
      (1 - Math.pow(1 + monthlyInterestRate, -loanTerm));
    return `El pago mensual es de ${monthlyPayment.toFixed(2)}.`;
  },
});

const convertCurrencyTool = tool({
  inputSchema: converteCurrencySchema,
  description: "Convierte una cantidad de una moneda a otra",
  execute: async (input) => {
    const { amount, from, to } = input;

    const currencies = await getCurrencies();

    const valueFrom = currencies[to].value;

    return `El valor de ${amount} ${from} en ${to} es de ${(
      amount * valueFrom
    ).toFixed(2)}${to}.`;
  },
});

export async function POST(request: Request) {
  const { prompt } = await request.json();

  try {
    const agent = new Agent({
      model: MODEL,
      tools: {
        calculateLoanPayment: calculateLoanPaymentTool,
        convertCurrency: convertCurrencyTool,
      },
      stopWhen: stepCountIs(5),
    });

    const result = agent.stream({ prompt });

    return result.toTextStreamResponse();
  } catch (error) {
    console.log(error);

    return Response.json(
      { error },
      {
        status: 500,
      }
    );
  }
}
