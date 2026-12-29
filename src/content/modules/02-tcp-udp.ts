import type { ModuleContent } from "../types";

export const moduleContent: ModuleContent = {
  "id": "02-tcp-udp",
  "title": "TCP vs UDP",
  "lede": "Reliable ordered streams versus independent datagrams.",
  "diagramSvg": "<svg viewBox=\"0 0 340 290\" role=\"img\" aria-label=\"TCP handshake\"><text x=\"64\" y=\"27\" text-anchor=\"middle\" fill=\"currentColor\">Client</text><text x=\"276\" y=\"27\" text-anchor=\"middle\" fill=\"currentColor\">Server</text><line x1=\"64\" y1=\"40\" x2=\"64\" y2=\"232\" stroke=\"currentColor\" stroke-dasharray=\"4 4\"/><line x1=\"276\" y1=\"40\" x2=\"276\" y2=\"232\" stroke=\"currentColor\" stroke-dasharray=\"4 4\"/><text x=\"170\" y=\"55\" text-anchor=\"middle\" fill=\"currentColor\">SYN →</text><text x=\"170\" y=\"93\" text-anchor=\"middle\" fill=\"currentColor\">← SYN-ACK</text><text x=\"170\" y=\"131\" text-anchor=\"middle\" fill=\"currentColor\">ACK →</text><text x=\"170\" y=\"169\" text-anchor=\"middle\" fill=\"currentColor\">Data →</text><text x=\"170\" y=\"207\" text-anchor=\"middle\" fill=\"currentColor\">← ACK</text><text x=\"170\" y=\"254\" text-anchor=\"middle\" fill=\"currentColor\">TCP: handshake, then ordered byte stream</text><text x=\"170\" y=\"276\" text-anchor=\"middle\" fill=\"currentColor\">UDP: send separate datagrams right away</text></svg>",
  "body": [
    "TCP opens a connection with a three-way handshake and then delivers an ordered, reliable byte stream.",
    "UDP sends independent datagrams. Live audio and video usually prefer timely delivery, so WebRTC media normally uses UDP."
  ],
  "takeaways": [
    "TCP opens a connection with a three-way handshake and delivers an ordered, reliable byte stream.",
    "TCP acknowledges data and retransmits missing data; later bytes wait until earlier missing bytes arrive.",
    "UDP sends independent datagrams without connection setup, ordering, or automatic retransmission.",
    "Files and chat messages need every byte. Live audio and video usually prefer timely delivery, so WebRTC media normally uses UDP."
  ],
  "quiz": [
    {
      "q": "Packet 2 is lost and packet 3 arrives over TCP. When does the application get packet 3?",
      "choices": [
        "Immediately",
        "After packet 2 is recovered",
        "Never"
      ],
      "answer": 1,
      "explain": "TCP delivers an ordered stream, so packet 3 waits for packet 2. This is head-of-line blocking."
    },
    {
      "q": "Which statement describes UDP?",
      "choices": [
        "It always retransmits lost packets",
        "It performs a three-way handshake",
        "It sends datagrams without guaranteeing delivery"
      ],
      "answer": 2,
      "explain": "UDP is a minimal transport. Applications can add their own feedback or recovery on top."
    },
    {
      "q": "Why does live audio usually use UDP?",
      "choices": [
        "A late retransmitted sound may no longer be useful",
        "UDP encrypts every packet",
        "UDP never loses packets"
      ],
      "answer": 0,
      "explain": "Real-time media has playback deadlines. Skipping missing audio is often better than pausing everything to recover it."
    }
  ],
  "sources": [
    {
      "label": "RFC 9293: Transmission Control Protocol",
      "href": "https://www.rfc-editor.org/rfc/rfc9293.html"
    },
    {
      "label": "RFC 768: User Datagram Protocol",
      "href": "https://www.rfc-editor.org/rfc/rfc768.html"
    },
    {
      "label": "RFC 5681: TCP Congestion Control",
      "href": "https://www.rfc-editor.org/rfc/rfc5681.html"
    }
  ],
  "videos": [
    {
      "id": "uwoD5YsGACg",
      "title": "TCP vs UDP Comparison",
      "caption": "An animated comparison of TCP and UDP. · PowerCert Animated Videos · 4:37"
    },
    {
      "id": "ihvbhwGblQg",
      "title": "Network Basics - Transport Layer and User Datagram Protocol Explained - Computerphile",
      "caption": "Goes deeper into the transport layer and UDP. · Computerphile · 15:21"
    }
  ]
};
