// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import mermaid from "astro-mermaid";
import starlightLlmsTxt from "starlight-llms-txt";

export default defineConfig({
  site: "https://knowledgebase.karmacircle.org",
  integrations: [
    // Must come before Starlight so ```mermaid blocks are handled first.
    mermaid({
      theme: "base",
      autoTheme: true,
      enableLog: false,
      mermaidConfig: {
        // Hand-drawn (Excalidraw-like) look for every diagram.
        look: "handDrawn",
        handDrawnSeed: 7,
        fontFamily: "Poppins, sans-serif",
        flowchart: { curve: "basis", htmlLabels: true },
        themeVariables: {
          primaryColor: "#faf4ec",
          primaryBorderColor: "#a8623e",
          primaryTextColor: "#212529",
          lineColor: "#8f5236",
          secondaryColor: "#f5f1ea",
          tertiaryColor: "#fffcf7",
        },
      },
    }),
    starlight({
      title: "KarmaCircle Knowledge Base",
      description:
        "How KarmaCircle works: features, flows, tech stack and architecture, written for people and for AI tools.",
      logo: {
        light: "./src/assets/karmacircle-mark-light.svg",
        dark: "./src/assets/karmacircle-mark-dark.svg",
        alt: "KarmaCircle",
      },
      favicon: "/favicon.svg",
      head: [
        { tag: "link", attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" } },
      ],
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/karmacircleCommunity/karmacircle-knowledgebase",
        },
      ],
      editLink: {
        baseUrl:
          "https://github.com/karmacircleCommunity/karmacircle-knowledgebase/edit/main/",
      },
      lastUpdated: true,
      customCss: ["./src/styles/brand.css"],
      sidebar: [
        {
          label: "Start here",
          items: [
            { label: "Welcome", link: "/" },
            "start-here/how-to-read",
            "start-here/product-at-a-glance",
            "start-here/glossary",
          ],
        },
        { label: "Platform", items: [{ autogenerate: { directory: "platform" } }] },
        { label: "Events", items: [{ autogenerate: { directory: "events" } }] },
        { label: "Organizations", items: [{ autogenerate: { directory: "organizations" } }] },
        { label: "Payments", items: [{ autogenerate: { directory: "payments" } }] },
        { label: "Accounts", items: [{ autogenerate: { directory: "accounts" } }] },
        { label: "Web app", items: [{ autogenerate: { directory: "web-app" } }] },
      ],
      plugins: [
        starlightLlmsTxt({
          projectName: "KarmaCircle",
          description:
            "KarmaCircle is a platform that connects NGOs, charities and volunteers. Organizations publish profiles and host events; people follow organizations, join events and support them with payments.",
          details:
            "Each page describes how a feature works in the current code, with the API routes, database tables and source files behind it. Source code: https://github.com/karmacircleCommunity/KarmaCircle",
        }),
      ],
    }),
  ],
});
