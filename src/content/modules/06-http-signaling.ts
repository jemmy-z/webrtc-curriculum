import type { ModuleContent } from "../types";

export const moduleContent: ModuleContent = {
  "id": "06-http-signaling",
  "title": "HTTP, WebSocket and signaling",
  "lede": "Compare an Azure Web PubSub chat app with WebRTC signaling and media.",
  "diagramSvg": "<svg viewBox=\"0 0 340 200\" role=\"img\" aria-label=\"Chat hub versus WebRTC media\"><text x=\"170\" y=\"24\" text-anchor=\"middle\" fill=\"currentColor\">Chat: HTTPS token → WSS hub → group fan-out</text><text x=\"170\" y=\"70\" text-anchor=\"middle\" fill=\"currentColor\">Signaling may ride the same hub</text><text x=\"170\" y=\"120\" text-anchor=\"middle\" fill=\"currentColor\">Media: UDP + DTLS-SRTP, P2P or SFU</text><text x=\"170\" y=\"170\" text-anchor=\"middle\" fill=\"currentColor\">Azure Web PubSub is a general public example</text></svg>",
  "body": [
    "HTTP sends requests and responses. A WebSocket keeps a connection open so either side can send messages at any time.",
    "A general public example is Azure Web PubSub: the client negotiates a token over HTTPS, opens a WebSocket to a hub, joins a group, and the service fans messages out over TCP+TLS.",
    "WebRTC signaling can ride that same kind of hub. Media travels separately, usually over UDP protected by DTLS-SRTP, peer-to-peer or through an SFU."
  ],
  "takeaways": [
    "HTTP sends requests and responses; WebSocket keeps a connection open so either side can send messages at any time.",
    "In the Azure Web PubSub chat example, the client gets a connection URL from an app server, connects to a hub, and joins a group where messages fan out.",
    "WebRTC signaling exchanges SDP and ICE candidates. WebRTC does not define which signaling service carries them.",
    "Once connected, WebRTC media travels separately, usually over UDP protected by DTLS-SRTP.",
    "Chat favors reliable, ordered delivery. Live media favors low delay and can skip packets that arrive too late."
  ],
  "quiz": [
    {
      "q": "How does a browser client get permission to connect to Azure Web PubSub?",
      "choices": [
        "It asks the app server to negotiate and receives a client URL and access token",
        "It connects directly to the TURN server",
        "It uses the DTLS fingerprint as a password"
      ],
      "answer": 0,
      "explain": "The app server authenticates the user and returns a client access URL containing a signed token."
    },
    {
      "q": "An app sends SDP and ICE candidates through Web PubSub. Where does the call's audio go?",
      "choices": [
        "Through Web PubSub as chat messages",
        "Over UDP with DTLS-SRTP, peer-to-peer or through an SFU",
        "Only through the app server's HTTPS endpoint"
      ],
      "answer": 1,
      "explain": "Signaling only negotiates the call. Media uses its own transport path."
    },
    {
      "q": "What does an SDP fingerprint help verify?",
      "choices": [
        "The chat group's name",
        "The DNS cache lifetime",
        "The certificate presented in the DTLS handshake"
      ],
      "answer": 2,
      "explain": "Each peer checks that the certificate used in DTLS matches the fingerprint received through signaling."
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
      "label": "RFC 9110: HTTP Semantics",
      "href": "https://www.rfc-editor.org/rfc/rfc9110.html"
    },
    {
      "label": "RFC 6455: The WebSocket Protocol",
      "href": "https://www.rfc-editor.org/rfc/rfc6455.html"
    },
    {
      "label": "RFC 9429: JSEP",
      "href": "https://www.rfc-editor.org/rfc/rfc9429.html"
    },
    {
      "label": "RFC 8866: Session Description Protocol",
      "href": "https://www.rfc-editor.org/rfc/rfc8866.html"
    },
    {
      "label": "RFC 8831: WebRTC data channels",
      "href": "https://www.rfc-editor.org/rfc/rfc8831.html"
    }
  ],
  "videos": [
    {
      "id": "nRZePB4kzWo",
      "title": "WebRTC Signaling Servers",
      "caption": "A conference talk on the role of signaling in a WebRTC call. · Kranky Geek · 40:38"
    },
    {
      "id": "5tBmkxpeTyE",
      "title": "What Really Happens During a WebSockets Connection - Wiresharking WebSockets",
      "caption": "Looks at an actual WebSocket connection in captured traffic. · Hussein Nasser · 13:53"
    }
  ],
  "playground": {
    "href": "/play/chat/",
    "label": "Open the WebSocket chat playground"
  }
};
