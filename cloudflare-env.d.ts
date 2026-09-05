// Tipagens dos bindings do Cloudflare Workers (Hyperdrive, etc.)
// Gerado para uso com @opennextjs/cloudflare e getCloudflareContext()

interface CloudflareEnv {
  HYPERDRIVE: {
    connectionString: string;
  };
  ASSETS?: Fetcher;
}
