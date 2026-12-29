import type { ModuleContent } from "../types";

export const moduleContent: ModuleContent = {
  "id": "13-capstone",
  "title": "Owning WebRTC at scale: build vs buy",
  "lede": "How real-time media differs from typical HTTPS request traffic, the challenges of running your own SFU, and which vendor pieces an SFU does and does not replace.",
  "diagramSvg": "<svg viewBox=\"0 0 340 160\" role=\"img\" aria-label=\"HTTPS versus WebRTC\"><text x=\"170\" y=\"40\" text-anchor=\"middle\" fill=\"currentColor\">HTTPS: short stateless requests</text><text x=\"170\" y=\"90\" text-anchor=\"middle\" fill=\"currentColor\">WebRTC: long-lived stateful media</text><text x=\"170\" y=\"130\" text-anchor=\"middle\" fill=\"currentColor\">Build vs buy is an ownership question</text></svg>",
  "body": [
    "HTTPS is short, stateless requests that any server can answer. WebRTC is long-lived, stateful media streams pinned to the server that holds the call.",
    "Running an SFU means operating public UDP networking, TURN relays, stateful scaling, and media quality controls.",
    "A hybrid design can own the media server while keeping a carrier for telephone connectivity, including STIR/SHAKEN and E911."
  ],
  "takeaways": [
    "WebRTC media is a long-lived stream, while signaling and services such as Azure Web PubSub carry messages over TCP-based connections.",
    "Running an SFU means operating public UDP networking, TURN relays, stateful scaling and media quality controls.",
    "A standard SFU can access media, so patient calls bring the server into HIPAA scope.",
    "A hybrid design can own the media server while keeping a carrier for telephone connectivity."
  ],
  "quiz": [
    {
      "q": "A team builds its own SFU. Does that replace a telephone carrier for PSTN calls?",
      "choices": [
        "Yes, an SFU provides phone numbers",
        "No, it still needs a carrier or SIP provider",
        "Only if the SFU uses UDP"
      ],
      "answer": 1,
      "explain": "An SFU routes media. A carrier connects the service to the public telephone network."
    },
    {
      "q": "In a standard SFU deployment, why does the SFU need healthcare safeguards?",
      "choices": [
        "It can access media because it terminates encryption on each connection",
        "It only forwards unencrypted IP addresses with no media",
        "HIPAA applies only to DNS"
      ],
      "answer": 0,
      "explain": "Standard SFUs use separate encrypted connections to each endpoint and can process the media."
    },
    {
      "q": "What should happen before removing an SFU node during deployment?",
      "choices": [
        "Stop it immediately",
        "Move every call by deleting its signaling",
        "Drain it and wait for active calls to end"
      ],
      "answer": 2,
      "explain": "Draining avoids interrupting live calls when removing a stateful media node."
    }
  ],
  "sources": [
    {
      "label": "Microsoft Learn: Azure Web PubSub hubs, groups and connections",
      "href": "https://learn.microsoft.com/en-us/azure/azure-web-pubsub/key-concepts"
    },
    {
      "label": "Microsoft Learn: Azure Web PubSub client protocols and negotiation",
      "href": "https://learn.microsoft.com/en-us/azure/azure-web-pubsub/concept-client-protocols"
    },
    {
      "label": "WebRTC for the Curious: connecting (ICE, STUN, TURN)",
      "href": "https://webrtcforthecurious.com/docs/03-connecting/"
    },
    {
      "label": "WebRTC for the Curious: media communication",
      "href": "https://webrtcforthecurious.com/docs/06-media-communication/"
    },
    {
      "label": "RFC 768: User Datagram Protocol (UDP)",
      "href": "https://www.rfc-editor.org/rfc/rfc768.html"
    },
    {
      "label": "RFC 3550: RTP and RTCP",
      "href": "https://www.rfc-editor.org/rfc/rfc3550.html"
    },
    {
      "label": "RFC 3711: Secure Real-time Transport Protocol (SRTP)",
      "href": "https://www.rfc-editor.org/rfc/rfc3711.html"
    },
    {
      "label": "RFC 5764: DTLS extension for SRTP key exchange",
      "href": "https://www.rfc-editor.org/rfc/rfc5764.html"
    },
    {
      "label": "RFC 8445: Interactive Connectivity Establishment (ICE)",
      "href": "https://www.rfc-editor.org/rfc/rfc8445.html"
    },
    {
      "label": "RFC 8656: TURN",
      "href": "https://www.rfc-editor.org/rfc/rfc8656.html"
    },
    {
      "label": "LiveKit: ports and firewall",
      "href": "https://docs.livekit.io/transport/self-hosting/ports-firewall/"
    },
    {
      "label": "LiveKit: Kubernetes and host networking",
      "href": "https://docs.livekit.io/transport/self-hosting/kubernetes/"
    },
    {
      "label": "LiveKit: distributed routing and draining",
      "href": "https://docs.livekit.io/transport/self-hosting/distributed/"
    },
    {
      "label": "LiveKit: end-to-end encryption",
      "href": "https://docs.livekit.io/transport/encryption/"
    },
    {
      "label": "FCC: STIR/SHAKEN caller ID authentication",
      "href": "https://www.fcc.gov/call-authentication"
    },
    {
      "label": "FCC: VoIP and 911 service",
      "href": "https://www.fcc.gov/consumers/guides/voip-and-911-service"
    }
  ],
  "videos": [
    {
      "id": "LVQnFzo3xn0",
      "title": "Building an end-to-end WebRTC service",
      "caption": "Covers the pieces involved in building a complete WebRTC service. · Kranky Geek · 30:23"
    }
  ],
  "callout": "The core shift: HTTPS is short, stateless requests. WebRTC is long-lived, stateful media streams pinned to the server that holds the call."
};
