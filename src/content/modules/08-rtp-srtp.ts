import type { ModuleContent } from "../types";

export const moduleContent: ModuleContent = {
  "id": "08-rtp-srtp",
  "title": "RTP, RTCP, SRTP and codecs",
  "lede": "Timing, feedback, encryption and compression for media.",
  "diagramSvg": "<svg viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"HTTPS versus WebRTC stacks\"><text x=\"80\" y=\"24\" text-anchor=\"middle\" fill=\"currentColor\">HTTPS</text><text x=\"250\" y=\"24\" text-anchor=\"middle\" fill=\"currentColor\">WebRTC</text><text x=\"80\" y=\"60\" text-anchor=\"middle\" fill=\"currentColor\">HTTP / TLS / TCP / IP</text><text x=\"250\" y=\"60\" text-anchor=\"middle\" fill=\"currentColor\">SRTP / DTLS / UDP / IP</text><text x=\"170\" y=\"120\" text-anchor=\"middle\" fill=\"currentColor\">UDP 8B · RTP 12B · auth tag 10B</text><text x=\"170\" y=\"160\" text-anchor=\"middle\" fill=\"currentColor\">HMAC-SHA1-80 is the typical 10-byte tag</text></svg>",
  "body": [
    "SRTP runs on top of UDP. UDP and SRTP are different layers, not alternatives.",
    "A typical media packet is IP, then an 8-byte UDP header, then a 12-byte RTP header, then the payload, then a 10-byte SRTP authentication tag with HMAC-SHA1-80."
  ],
  "takeaways": [
    "A codec compresses audio or video; RTP packages the compressed data with sequence numbers, timestamps and a stream identifier.",
    "SRTP encrypts the RTP payload and protects the header and payload against tampering and replay.",
    "RTCP carries feedback about reception, loss and bandwidth.",
    "Both ends must agree on a codec during SDP negotiation."
  ],
  "quiz": [
    {
      "q": "Which part of a typical SRTP packet is encrypted?",
      "choices": [
        "The RTP header and the payload",
        "The media payload",
        "The UDP header"
      ],
      "answer": 1,
      "explain": "The RTP header normally remains readable so receivers and forwarders can process the stream, while the payload is encrypted."
    },
    {
      "q": "What does the RTP SSRC identify?",
      "choices": [
        "A media stream source",
        "The user's DNS server",
        "The video codec family"
      ],
      "answer": 0,
      "explain": "The synchronization source identifier distinguishes one RTP stream from others."
    },
    {
      "q": "A receiver sees that an RTP packet was altered. How does it detect this?",
      "choices": [
        "By checking the IP address length",
        "By asking DNS",
        "By verifying the SRTP authentication tag"
      ],
      "answer": 2,
      "explain": "The authentication tag covers the RTP header and the encrypted payload."
    }
  ],
  "sources": [
    {
      "label": "RFC 768: User Datagram Protocol",
      "href": "https://www.rfc-editor.org/rfc/rfc768.html"
    },
    {
      "label": "RFC 3550: RTP and RTCP",
      "href": "https://www.rfc-editor.org/rfc/rfc3550.html"
    },
    {
      "label": "RFC 3711: Secure Real-time Transport Protocol",
      "href": "https://www.rfc-editor.org/rfc/rfc3711.html"
    },
    {
      "label": "RFC 5764: DTLS-SRTP",
      "href": "https://www.rfc-editor.org/rfc/rfc5764.html"
    },
    {
      "label": "RFC 6716: Opus audio codec",
      "href": "https://www.rfc-editor.org/rfc/rfc6716.html"
    }
  ],
  "videos": [
    {
      "id": "bd7_uM0yhVQ",
      "title": "RTP vs RTCP vs SRTP: What's the Difference?",
      "caption": "A concise comparison of RTP, RTCP and SRTP. · Tsahi Levent-Levi · 5:36"
    }
  ],
  "playground": {
    "href": "/play/loopback/",
    "label": "Open the loopback call playground"
  }
};
