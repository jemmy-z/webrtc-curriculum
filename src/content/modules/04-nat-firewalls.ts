import type { ModuleContent } from "../types";

export const moduleContent: ModuleContent = {
  "id": "04-nat-firewalls",
  "title": "NAT and firewalls",
  "lede": "Why many devices share an address and inbound traffic is filtered.",
  "diagramSvg": "<svg viewBox=\"0 0 340 220\" role=\"img\" aria-label=\"NAT and firewall\"><rect x=\"8\" y=\"20\" width=\"130\" height=\"50\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/><text x=\"73\" y=\"50\" text-anchor=\"middle\" fill=\"currentColor\">Phone · private IP</text><rect x=\"8\" y=\"140\" width=\"130\" height=\"50\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/><text x=\"73\" y=\"170\" text-anchor=\"middle\" fill=\"currentColor\">Laptop · private IP</text><rect x=\"190\" y=\"80\" width=\"140\" height=\"58\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/><text x=\"260\" y=\"114\" text-anchor=\"middle\" fill=\"currentColor\">NAT + firewall</text></svg>",
  "body": [
    "NAT lets several private devices share one public IP. A mapping table translates returning packets back to the original device.",
    "A stateful firewall tracks outgoing traffic and can block unsolicited incoming traffic. Symmetric NATs make direct peer-to-peer connections harder."
  ],
  "takeaways": [
    "NAT lets several devices with private addresses share one public IP address, using different public ports.",
    "The NAT stores a mapping table and translates returning packets back to the original device.",
    "A stateful firewall tracks outgoing traffic and can block unsolicited incoming traffic.",
    "Symmetric NATs use different mappings for different destinations, which makes direct peer-to-peer connections harder."
  ],
  "quiz": [
    {
      "q": "Two laptops at home open connections to the same server. How does the home NAT send replies to the correct laptop?",
      "choices": [
        "It uses its translation table",
        "It sends every reply to both",
        "It changes the server's DNS name"
      ],
      "answer": 0,
      "explain": "The NAT records each mapping and reverses the translation for returning packets."
    },
    {
      "q": "With a symmetric NAT, what happens when the same local socket contacts two different destinations?",
      "choices": [
        "Both always use the same public port",
        "Each destination can get a different public mapping",
        "No mapping is created"
      ],
      "answer": 1,
      "explain": "Symmetric NAT mappings depend on the destination, so an address learned from STUN may not work for another peer."
    },
    {
      "q": "What is the difference between NAT and a firewall?",
      "choices": [
        "They are exactly the same",
        "NAT translates addresses; a firewall decides which traffic is allowed",
        "Only NAT encrypts traffic"
      ],
      "answer": 1,
      "explain": "One device often performs both jobs, but translating addresses and filtering traffic are separate functions."
    }
  ],
  "sources": [
    {
      "label": "RFC 1918: Address allocation for private internets",
      "href": "https://www.rfc-editor.org/rfc/rfc1918.html"
    },
    {
      "label": "RFC 4787: NAT behavioral requirements for UDP",
      "href": "https://www.rfc-editor.org/rfc/rfc4787.html"
    },
    {
      "label": "RFC 3489: Classic STUN definition of NAT types",
      "href": "https://www.rfc-editor.org/rfc/rfc3489.html"
    }
  ],
  "videos": [
    {
      "id": "FTUV0t6JaDA",
      "title": "NAT Explained - Network Address Translation",
      "caption": "A quick animated look at address translation. · PowerCert Animated Videos · 4:26"
    },
    {
      "id": "kDEX1HXybrU",
      "title": "What is a Firewall?",
      "caption": "Explains how firewalls decide which traffic to allow. · PowerCert Animated Videos · 6:25"
    }
  ]
};
