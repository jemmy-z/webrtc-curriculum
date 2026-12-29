import type { ModuleContent } from "../types";

export const moduleContent: ModuleContent = {
  "id": "05-tls-dtls",
  "title": "TLS and DTLS",
  "lede": "Handshakes, certificates and encryption keys.",
  "diagramSvg": "<svg viewBox=\"0 0 340 220\" role=\"img\" aria-label=\"TLS and DTLS stacks\"><text x=\"82\" y=\"18\" text-anchor=\"middle\" fill=\"currentColor\">Web traffic</text><text x=\"258\" y=\"18\" text-anchor=\"middle\" fill=\"currentColor\">WebRTC</text><text x=\"82\" y=\"60\" text-anchor=\"middle\" fill=\"currentColor\">HTTP / WebSocket</text><text x=\"258\" y=\"60\" text-anchor=\"middle\" fill=\"currentColor\">SRTP / SCTP</text><text x=\"82\" y=\"110\" text-anchor=\"middle\" fill=\"currentColor\">TLS</text><text x=\"258\" y=\"110\" text-anchor=\"middle\" fill=\"currentColor\">DTLS</text><text x=\"82\" y=\"160\" text-anchor=\"middle\" fill=\"currentColor\">TCP</text><text x=\"258\" y=\"160\" text-anchor=\"middle\" fill=\"currentColor\">UDP</text><text x=\"82\" y=\"200\" text-anchor=\"middle\" fill=\"currentColor\">IP</text><text x=\"258\" y=\"200\" text-anchor=\"middle\" fill=\"currentColor\">IP</text></svg>",
  "body": [
    "A handshake authenticates the other side and establishes shared keys. HTTPS relies on certificates signed through a trusted certificate authority.",
    "WebRTC compares the DTLS certificate with a fingerprint previously received in SDP. Encryption does not hide IP addresses or ports."
  ],
  "takeaways": [
    "A handshake authenticates the other side and establishes shared keys for encryption.",
    "HTTPS relies on certificates signed through a trusted certificate authority.",
    "WebRTC compares the DTLS certificate with a fingerprint previously received in SDP.",
    "DTLS adapts TLS to datagrams; WebRTC uses DTLS-SRTP to derive keys for SRTP media.",
    "Encryption provides confidentiality and detects tampering, but it does not hide IP addresses or ports."
  ],
  "quiz": [
    {
      "q": "How does a browser know a WebRTC peer's DTLS certificate is the expected one?",
      "choices": [
        "It compares the certificate with the fingerprint in SDP",
        "UDP carries a trusted port number",
        "Every packet contains the private key"
      ],
      "answer": 0,
      "explain": "The SDP fingerprint ties the media connection to the identity received through signaling."
    },
    {
      "q": "What should happen if identity verification fails?",
      "choices": [
        "Switch to unencrypted data",
        "Continue and show only a warning",
        "Stop the handshake"
      ],
      "answer": 2,
      "explain": "Continuing would allow an impostor to read or alter the communication."
    },
    {
      "q": "After the handshake, what protects the ongoing data?",
      "choices": [
        "Symmetric session keys",
        "A new DNS lookup per packet",
        "The TCP port number"
      ],
      "answer": 0,
      "explain": "Both endpoints derive symmetric session keys, which efficiently protect the following data."
    }
  ],
  "sources": [
    {
      "label": "RFC 8446: TLS 1.3",
      "href": "https://www.rfc-editor.org/rfc/rfc8446.html"
    },
    {
      "label": "RFC 9147: DTLS 1.3",
      "href": "https://www.rfc-editor.org/rfc/rfc9147.html"
    },
    {
      "label": "RFC 5764: DTLS extension to establish keys for SRTP",
      "href": "https://www.rfc-editor.org/rfc/rfc5764.html"
    }
  ],
  "videos": [
    {
      "id": "0TLDTodL7Lc",
      "title": "Transport Layer Security (TLS) - Computerphile",
      "caption": "Walks through the security properties behind HTTPS. · Computerphile · 15:33"
    },
    {
      "id": "NmM9HA2MQGI",
      "title": "Secret Key Exchange (Diffie-Hellman) - Computerphile",
      "caption": "Shows how two parties agree on a shared secret over an open network. · Computerphile · 8:40"
    }
  ]
};
