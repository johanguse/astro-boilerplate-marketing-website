import {
  definePlugin,
  type EmailDeliverEvent,
  type PluginContext,
  type PluginDescriptor,
} from "emdash";

export const CLOUDFLARE_EMAIL_PLUGIN_ID = "cloudflare-email";
export const DEFAULT_FROM_ADDRESS = "welcome@notification.cfstack.fans";
export const DEFAULT_FROM_NAME = "CF Full Stack";

export interface CloudflareEmailPluginOptions {
  /** Verified sender email address on a Cloudflare Email Service domain. */
  fromAddress?: string;
  /** Optional display name for the sender address. */
  fromName?: string;
  /** Workers `send_email` binding name (defaults to `"EMAIL"`). */
  bindingName?: keyof Pick<Env, "EMAIL">;
}

type BindingResolver = (
  bindingName: keyof Pick<Env, "EMAIL">
) => Promise<SendEmail | undefined>;

async function resolveWorkersEmailBinding(
  bindingName: keyof Pick<Env, "EMAIL">
): Promise<SendEmail | undefined> {
  const { env } = await import("cloudflare:workers");
  return (env as Partial<Env>)[bindingName];
}

function normalizeOptionalString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function buildCloudflareEmailPayload(
  message: EmailDeliverEvent["message"],
  fromAddress: string,
  fromName?: string
): EmailMessageBuilder {
  const from: string | EmailAddress = fromName
    ? { email: fromAddress, name: fromName }
    : fromAddress;

  const payload: EmailMessageBuilder = {
    to: message.to,
    from,
    subject: message.subject,
    text: message.text,
  };

  if (message.html) {
    payload.html = message.html;
  }
  if (message.cc && message.cc.length > 0) {
    payload.cc = message.cc;
  }
  if (message.replyTo) {
    payload.replyTo = message.replyTo;
  }

  return payload;
}

export function createCloudflareEmailHandler(
  options: CloudflareEmailPluginOptions = {},
  resolveBinding: BindingResolver = resolveWorkersEmailBinding
) {
  const bindingName = options.bindingName ?? "EMAIL";
  const defaultFromAddress =
    normalizeOptionalString(options.fromAddress) ?? DEFAULT_FROM_ADDRESS;
  const defaultFromName =
    options.fromName === undefined
      ? DEFAULT_FROM_NAME
      : normalizeOptionalString(options.fromName);

  return async (
    event: EmailDeliverEvent,
    ctx: PluginContext
  ): Promise<void> => {
    const emailBinding = await resolveBinding(bindingName);
    if (!emailBinding) {
      throw new Error(
        `Cloudflare Email binding "${bindingName}" is not available. Add \`EMAIL: bindings.sendEmail()\` to cloudflare.config.ts and redeploy.`
      );
    }

    const storedFromAddress = normalizeOptionalString(
      await ctx.settings.get<string>("fromAddress")
    );
    const storedFromName = normalizeOptionalString(
      await ctx.settings.get<string>("fromName")
    );

    const fromAddress = storedFromAddress ?? defaultFromAddress;
    const fromName = storedFromName ?? defaultFromName;
    const payload = buildCloudflareEmailPayload(
      event.message,
      fromAddress,
      fromName
    );

    try {
      const result = await emailBinding.send(payload);
      ctx.log.info("Email delivered via Cloudflare Email Service", {
        messageId: result.messageId,
        to: event.message.to,
        subject: event.message.subject,
        source: event.source,
      });
    } catch (error) {
      const code =
        typeof error === "object" && error !== null && "code" in error
          ? String((error as { code?: unknown }).code)
          : undefined;
      ctx.log.error("Cloudflare Email Service delivery failed", {
        code,
        error: error instanceof Error ? error.message : String(error),
        to: event.message.to,
        from: fromAddress,
      });
      throw error;
    }
  };
}

/**
 * Native EmDash plugin entrypoint invoked by `virtual:emdash/plugins`.
 */
export function createPlugin(options: CloudflareEmailPluginOptions = {}) {
  return definePlugin({
    id: CLOUDFLARE_EMAIL_PLUGIN_ID,
    version: "1.0.0",
    capabilities: ["hooks.email-transport:register"],
    hooks: {
      "email:deliver": {
        exclusive: true,
        timeout: 15_000,
        handler: createCloudflareEmailHandler(options),
      },
    },
  });
}

/**
 * Descriptor factory for `astro.config.ts` (`emdash({ plugins: [...] })`).
 */
export function cloudflareEmailPlugin(
  options: CloudflareEmailPluginOptions = {}
): PluginDescriptor<CloudflareEmailPluginOptions> {
  return {
    id: CLOUDFLARE_EMAIL_PLUGIN_ID,
    displayName: "Cloudflare Email Service",
    description:
      "Delivers EmDash transactional emails (magic links, invites, notifications) via the Cloudflare Workers send_email binding.",
    version: "1.0.0",
    format: "native",
    entrypoint: "@/lib/cloudflareEmailPlugin",
    options,
    settingsSchema: {
      fromAddress: {
        type: "email",
        label: "From email address",
        description:
          "Sender address on a domain onboarded to Cloudflare Email Service.",
        default: options.fromAddress ?? DEFAULT_FROM_ADDRESS,
      },
      fromName: {
        type: "string",
        label: "From display name",
        description:
          "Optional display name shown alongside the sender address.",
        default: options.fromName ?? DEFAULT_FROM_NAME,
      },
    },
  };
}
