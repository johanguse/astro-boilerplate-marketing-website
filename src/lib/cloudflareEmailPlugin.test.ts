import type { EmailDeliverEvent, PluginContext } from "emdash";
import { describe, expect, it, vi } from "vitest";
import {
  buildCloudflareEmailPayload,
  CLOUDFLARE_EMAIL_PLUGIN_ID,
  cloudflareEmailPlugin,
  createCloudflareEmailHandler,
  createPlugin,
  DEFAULT_FROM_ADDRESS,
  DEFAULT_FROM_NAME,
} from "./cloudflareEmailPlugin";

function createMockContext(settings: Record<string, unknown> = {}) {
  const log = {
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  };

  const ctx = {
    settings: {
      get: vi.fn(async (key: string) => settings[key] ?? null),
    },
    log,
  } as unknown as PluginContext;

  return { ctx, log };
}

describe("cloudflareEmailPlugin", () => {
  it("builds a descriptor referencing the native plugin entrypoint", () => {
    const descriptor = cloudflareEmailPlugin({
      fromAddress: "auth@notification.cfstack.fans",
      fromName: "CF Full Stack",
    });

    expect(descriptor.id).toBe(CLOUDFLARE_EMAIL_PLUGIN_ID);
    expect(descriptor.format).toBe("native");
    expect(descriptor.entrypoint).toBe("@/lib/cloudflareEmailPlugin");
    expect(descriptor.options).toEqual({
      fromAddress: "auth@notification.cfstack.fans",
      fromName: "CF Full Stack",
    });
  });

  it("registers an exclusive email:deliver hook via createPlugin", () => {
    const plugin = createPlugin();
    expect(plugin.id).toBe(CLOUDFLARE_EMAIL_PLUGIN_ID);
    expect(plugin.capabilities).toContain("hooks.email-transport:register");
    expect(plugin.hooks["email:deliver"]?.exclusive).toBe(true);
  });

  it("formats EmailMessageBuilder with display name, html, cc, and replyTo", () => {
    const payload = buildCloudflareEmailPayload(
      {
        to: "johanguse@gmail.com",
        cc: ["ops@cfstack.fans"],
        replyTo: "support@cfstack.fans",
        subject: "Sign in to CF Full Stack",
        text: "Click the link to sign in.",
        html: "<p>Click the link to sign in.</p>",
      },
      "welcome@notification.cfstack.fans",
      "CF Full Stack"
    );

    expect(payload).toEqual({
      to: "johanguse@gmail.com",
      cc: ["ops@cfstack.fans"],
      replyTo: "support@cfstack.fans",
      from: {
        email: "welcome@notification.cfstack.fans",
        name: "CF Full Stack",
      },
      subject: "Sign in to CF Full Stack",
      text: "Click the link to sign in.",
      html: "<p>Click the link to sign in.</p>",
    });
  });

  it("uses a plain string for from when no display name is provided", () => {
    const payload = buildCloudflareEmailPayload(
      {
        to: "johanguse@gmail.com",
        subject: "Magic link",
        text: "Sign in",
      },
      "welcome@notification.cfstack.fans"
    );

    expect(payload.from).toBe("welcome@notification.cfstack.fans");
    expect(payload.html).toBeUndefined();
    expect(payload.cc).toBeUndefined();
    expect(payload.replyTo).toBeUndefined();
  });

  it("sends email through the Cloudflare EMAIL binding using plugin settings overrides", async () => {
    const send = vi.fn(async () => ({ messageId: "msg_123" }));
    const mockBinding = { send } as unknown as SendEmail;
    const { ctx, log } = createMockContext({
      fromAddress: "login@notification.cfstack.fans",
      fromName: "CF Stack Auth",
    });

    const handler = createCloudflareEmailHandler(
      {
        fromAddress: DEFAULT_FROM_ADDRESS,
        fromName: DEFAULT_FROM_NAME,
      },
      async () => mockBinding
    );

    const event = {
      message: {
        to: "johanguse@gmail.com",
        subject: "Your magic link",
        text: "Sign in here",
        html: "<p>Sign in here</p>",
      },
      source: "system",
    } as EmailDeliverEvent;

    await handler(event, ctx);

    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith({
      to: "johanguse@gmail.com",
      from: {
        email: "login@notification.cfstack.fans",
        name: "CF Stack Auth",
      },
      subject: "Your magic link",
      text: "Sign in here",
      html: "<p>Sign in here</p>",
    });
    expect(log.info).toHaveBeenCalledWith(
      "Email delivered via Cloudflare Email Service",
      expect.objectContaining({ messageId: "msg_123" })
    );
  });

  it("throws a clear error if the EMAIL binding is missing", async () => {
    const { ctx } = createMockContext();
    const handler = createCloudflareEmailHandler({}, async () => undefined);

    await expect(
      handler(
        {
          message: {
            to: "johanguse@gmail.com",
            subject: "Test",
            text: "Test",
          },
          source: "system",
        } as EmailDeliverEvent,
        ctx
      )
    ).rejects.toThrow(/EMAIL/);
  });

  it("logs error code and rethrows when binding.send rejects", async () => {
    const apiError = Object.assign(new Error("Domain not onboarded"), {
      code: "DOMAIN_NOT_VERIFIED",
    });
    const send = vi.fn(async () => {
      throw apiError;
    });
    const { ctx, log } = createMockContext();
    const handler = createCloudflareEmailHandler(
      {},
      async () => ({ send }) as unknown as SendEmail
    );

    await expect(
      handler(
        {
          message: {
            to: "johanguse@gmail.com",
            subject: "Test",
            text: "Test",
          },
          source: "system",
        } as EmailDeliverEvent,
        ctx
      )
    ).rejects.toThrow("Domain not onboarded");

    expect(log.error).toHaveBeenCalledWith(
      "Cloudflare Email Service delivery failed",
      expect.objectContaining({ code: "DOMAIN_NOT_VERIFIED" })
    );
  });
});
