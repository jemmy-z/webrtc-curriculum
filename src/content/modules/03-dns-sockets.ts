import type { ModuleContent } from "../types";

export const moduleContent: ModuleContent = {
  "id": "03-dns-sockets",
  "title": "DNS, ports and sockets",
  "lede": "How a name becomes an address and reaches one program.",
  "diagramSvg": "<svg viewBox=\"0 0 340 180\" role=\"img\" aria-label=\"Ports deliver packets\"><rect x=\"90\" y=\"8\" width=\"160\" height=\"44\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/><text x=\"170\" y=\"35\" text-anchor=\"middle\" fill=\"currentColor\">Incoming packets</text><rect x=\"8\" y=\"110\" width=\"100\" height=\"56\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/><text x=\"58\" y=\"142\" text-anchor=\"middle\" fill=\"currentColor\">DNS · 53</text><rect x=\"120\" y=\"110\" width=\"100\" height=\"56\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/><text x=\"170\" y=\"142\" text-anchor=\"middle\" fill=\"currentColor\">HTTPS · 443</text><rect x=\"232\" y=\"110\" width=\"100\" height=\"56\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/><text x=\"282\" y=\"142\" text-anchor=\"middle\" fill=\"currentColor\">Media · UDP</text></svg>",
  "body": [
    "DNS translates names such as chat.example.com into IP addresses. A recursive resolver may answer from cache or follow referrals from root to TLD to the authoritative server.",
    "A port identifies a program. A flow is commonly identified by the 5-tuple: protocol, source IP, source port, destination IP, and destination port."
  ],
  "takeaways": [
    "DNS translates names such as chat.example.com into IP addresses.",
    "A recursive resolver can answer from its cache or follow referrals from root to top-level domain to authoritative servers.",
    "A port identifies a program or service on a device. TCP and UDP have separate port spaces.",
    "A network flow is commonly identified by protocol, source IP, source port, destination IP, and destination port."
  ],
  "quiz": [
    {
      "q": "Which DNS server holds the final answer for example.com?",
      "choices": [
        "The root server",
        "The authoritative server for example.com",
        "The home router"
      ],
      "answer": 1,
      "explain": "The authoritative server is responsible for the domain's records. Other servers can refer queries or cache answers."
    },
    {
      "q": "Two browser tabs connect to the same HTTPS server. What usually distinguishes those connections?",
      "choices": [
        "Different local ports",
        "Different server domain protocols",
        "Different DNS root servers"
      ],
      "answer": 0,
      "explain": "The client typically assigns a different local port to each connection to the same server."
    },
    {
      "q": "How long can a DNS answer normally be reused from a cache?",
      "choices": [
        "Forever",
        "Until its TTL expires",
        "Only until the next packet"
      ],
      "answer": 1,
      "explain": "The TTL limits how long a cached DNS record may be reused before a fresh lookup."
    }
  ],
  "sources": [
    {
      "label": "RFC 1034: Domain names: concepts and facilities",
      "href": "https://www.rfc-editor.org/rfc/rfc1034.html"
    },
    {
      "label": "RFC 1035: Domain names: implementation",
      "href": "https://www.rfc-editor.org/rfc/rfc1035.html"
    },
    {
      "label": "MDN: What is a domain name?",
      "href": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_domain_name"
    }
  ],
  "videos": [
    {
      "id": "uOfonONtIuk",
      "title": "How DNS Works - Computerphile",
      "caption": "Explains how DNS turns a domain name into an IP address. · Computerphile · 8:04"
    },
    {
      "id": "g2fT-g9PX9o",
      "title": "Network Ports Explained",
      "caption": "Shows how ports deliver traffic to the right application. · PowerCert Animated Videos · 10:32"
    }
  ]
};
