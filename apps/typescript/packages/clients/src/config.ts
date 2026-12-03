/** Base URLs for Python microservice HTTP adapters (see apps/python/services/run_python_services.py). */

export interface PythonServiceUrls {
  readonly gateway: string;
  readonly order: string;
  readonly pricing: string;
}

function trimSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

export function readPythonServiceUrls(): PythonServiceUrls {
  return {
    gateway: trimSlash(process.env.ORDERLAB_PYTHON_GATEWAY_URL ?? "http://127.0.0.1:18080"),
    order: trimSlash(process.env.ORDERLAB_PYTHON_ORDER_URL ?? "http://127.0.0.1:18081"),
    pricing: trimSlash(process.env.ORDERLAB_PYTHON_PRICING_URL ?? "http://127.0.0.1:18082"),
  };
}