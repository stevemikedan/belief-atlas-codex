export function loadEnvironment() {
  const maybeLoadEnvFile = (process as typeof process & {
    loadEnvFile?: (path?: string) => void;
  }).loadEnvFile;

  if (maybeLoadEnvFile) {
    try {
      maybeLoadEnvFile();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      if (!message.includes("ENOENT")) {
        throw error;
      }
    }
  }
}
