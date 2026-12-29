import type { ModuleContent } from "../types";

export const moduleContent: ModuleContent = {
  "id": "10-sfu-simulcast",
  "title": "P2P, SFU and MCU topologies",
  "lede": "How group calls distribute media, and what simulcast changes.",
  "diagramSvg": "<svg viewBox=\"0 0 340 160\" role=\"img\" aria-label=\"Mesh SFU MCU\"><text x=\"170\" y=\"40\" text-anchor=\"middle\" fill=\"currentColor\">Mesh: every pair</text><text x=\"170\" y=\"80\" text-anchor=\"middle\" fill=\"currentColor\">SFU: forward copies</text><text x=\"170\" y=\"120\" text-anchor=\"middle\" fill=\"currentColor\">MCU: mix on the server</text></svg>",
  "body": [
    "In a mesh, every participant uploads to every other participant. An SFU forwards packets. An MCU mixes them.",
    "Simulcast uploads several quality layers so the SFU can forward a suitable layer to each receiver. SVC puts several levels in one scalable stream."
  ],
  "takeaways": [
    "In a peer-to-peer mesh, every participant uploads a separate copy of its media to every other participant.",
    "An SFU receives one upload from each participant and forwards copies without normally decoding the media.",
    "An MCU decodes, mixes and re-encodes media, saving receiver bandwidth but using more server processing.",
    "Simulcast sends several quality layers; the SFU chooses which layer to forward to each receiver.",
    "SVC puts several quality levels into one scalable encoded stream, allowing selective forwarding of layers."
  ],
  "quiz": [
    {
      "q": "In a four-person mesh, to how many other participants does each person upload video?",
      "choices": [
        "One",
        "Two",
        "Three"
      ],
      "answer": 2,
      "explain": "Each participant in a mesh sends its media directly to every other participant."
    },
    {
      "q": "What does an SFU normally do with incoming media?",
      "choices": [
        "Decodes and combines all streams",
        "Forwards selected streams to receivers",
        "Stores all media before delivery"
      ],
      "answer": 1,
      "explain": "A selective forwarding unit forwards packets to the chosen receivers."
    },
    {
      "q": "What changes when a sender enables simulcast?",
      "choices": [
        "It uploads multiple quality versions, increasing its upload",
        "It uploads nothing",
        "The SFU must decode every video"
      ],
      "answer": 0,
      "explain": "Simulcast increases sender upload in exchange for letting the SFU forward different qualities to different receivers."
    }
  ],
  "sources": [
    {
      "label": "RFC 7667: RTP topologies",
      "href": "https://www.rfc-editor.org/rfc/rfc7667.html"
    },
    {
      "label": "WebRTC for the Curious: Media communication",
      "href": "https://webrtcforthecurious.com/docs/06-media-communication/"
    },
    {
      "label": "LiveKit: Advanced video settings",
      "href": "https://docs.livekit.io/transport/media/advanced/"
    }
  ],
  "videos": [
    {
      "id": "cmzERa0bk0Y",
      "title": "Beyond P2P: Video Routing in WebRTC",
      "caption": "Explains why multiparty WebRTC calls use media servers. · Chrome for Developers · 19:31"
    },
    {
      "id": "0Kwe94Apy-0",
      "title": "Infrastructure Week 2023 -- Simulcast",
      "caption": "Daily explains how simulcast helps video calls. · Daily · 6:01"
    }
  ],
  "playground": {
    "href": "/play/datachannel/",
    "label": "Open the data channel playground"
  }
};
