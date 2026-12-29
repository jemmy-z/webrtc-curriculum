import type { ModuleContent } from "../types";

export const moduleContent: ModuleContent = {
  "id": "01-packets-ip",
  "title": "Packets and the IP layer",
  "lede": "How data is wrapped and forwarded across networks.",
  "diagramSvg": "<svg viewBox=\"0 0 340 240\" role=\"img\" aria-label=\"Encapsulation layers\"><rect x=\"20\" y=\"6\" width=\"300\" height=\"42\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/><text x=\"170\" y=\"32\" text-anchor=\"middle\" fill=\"currentColor\">Application · audio, video, or a web request</text><rect x=\"20\" y=\"68\" width=\"300\" height=\"42\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/><text x=\"170\" y=\"94\" text-anchor=\"middle\" fill=\"currentColor\">Transport · TCP or UDP · ports</text><rect x=\"20\" y=\"130\" width=\"300\" height=\"42\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/><text x=\"170\" y=\"156\" text-anchor=\"middle\" fill=\"currentColor\">Internet · IP source and destination</text><rect x=\"20\" y=\"192\" width=\"300\" height=\"42\" rx=\"8\" fill=\"none\" stroke=\"currentColor\"/><text x=\"170\" y=\"218\" text-anchor=\"middle\" fill=\"currentColor\">Link · Wi-Fi or Ethernet · one hop</text></svg>",
  "body": [
    "Networks split application data into packets. Each packet is wrapped with headers that tell devices where it should go.",
    "Routers forward packets hop by hop. The link-layer frame changes on every hop; the IP addresses identify the endpoints unless NAT translates them."
  ],
  "takeaways": [
    "Networks split data into packets, each carrying headers that tell devices where it should go.",
    "IP addresses identify the source and destination; routers forward each packet toward its destination.",
    "Encapsulation adds headers at the sender, and the receiver removes them in reverse order.",
    "IP is best effort: a packet can be lost, delayed, duplicated, or arrive out of order.",
    "TTL prevents packets from looping forever; IPv6 calls the same field a hop limit."
  ],
  "quiz": [
    {
      "q": "Which header normally changes on every hop?",
      "choices": [
        "The link-layer frame header",
        "The final destination IP address",
        "The audio data"
      ],
      "answer": 0,
      "explain": "Each link has its own frame. IP addresses identify the endpoints, unless something like NAT translates them."
    },
    {
      "q": "What does IP guarantee about delivery?",
      "choices": [
        "Every packet arrives in order",
        "Lost packets are always resent",
        "Nothing: it makes a best effort"
      ],
      "answer": 2,
      "explain": "IP forwards packets when it can. Higher layers, such as TCP, add reliability."
    },
    {
      "q": "Why does a router decrease the TTL?",
      "choices": [
        "To encrypt the packet",
        "To stop packets circling forever",
        "To choose a transport port"
      ],
      "answer": 1,
      "explain": "When the TTL reaches zero, the packet is discarded, so a routing loop cannot keep it alive forever."
    }
  ],
  "sources": [
    {
      "label": "RFC 791: Internet Protocol",
      "href": "https://www.rfc-editor.org/rfc/rfc791.html"
    },
    {
      "label": "RFC 8200: Internet Protocol, Version 6",
      "href": "https://www.rfc-editor.org/rfc/rfc8200.html"
    }
  ],
  "videos": [
    {
      "id": "PG9oKZdFb7w",
      "title": "Network Stacks and the Internet - Computerphile",
      "caption": "See how each network layer wraps the data passed down by the layer above. · Computerphile · 7:11"
    },
    {
      "id": "L6bDA5FK6gs",
      "title": "IP Addresses and the Internet - Computerphile",
      "caption": "A short introduction to IP addresses and how they identify destinations. · Computerphile · 5:41"
    }
  ]
};
