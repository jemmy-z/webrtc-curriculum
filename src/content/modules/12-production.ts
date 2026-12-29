import type { ModuleContent } from "../types";

export const moduleContent: ModuleContent = {
  "id": "12-production",
  "title": "Running WebRTC in production",
  "lede": "Scaling, observability, security and HIPAA.",
  "diagramSvg": "<svg viewBox=\"0 0 340 180\" role=\"img\" aria-label=\"Production media path\"><text x=\"170\" y=\"36\" text-anchor=\"middle\" fill=\"currentColor\">Patient → app server token</text><text x=\"170\" y=\"80\" text-anchor=\"middle\" fill=\"currentColor\">Room directory → SFU node</text><text x=\"170\" y=\"124\" text-anchor=\"middle\" fill=\"currentColor\">Monitoring: quality + audit logs</text></svg>",
  "body": [
    "A room is live state on a media server. Drain nodes gradually instead of stopping them during calls.",
    "Monitor per-call RTT, jitter, loss, and freezes. A standard SFU can access media, so patient calls bring HIPAA safeguards into scope. This is general public guidance, not legal advice."
  ],
  "takeaways": [
    "A room is live state on a media server. Drain nodes gradually instead of stopping them during calls.",
    "Monitor per-call quality, including round-trip time, jitter, packet loss and freezes, using metrics such as WebRTC getStats().",
    "Give clients short-lived authorization tokens limited to the rooms they may join, and protect public media and TURN ports.",
    "Systems that handle electronic protected health information need administrative, physical and technical safeguards under the HIPAA Security Rule.",
    "Limit who can access recordings and transcripts, and define how long they are retained."
  ],
  "quiz": [
    {
      "q": "What happens when an SFU node starts draining?",
      "choices": [
        "All active calls immediately end",
        "Existing calls continue and new rooms go elsewhere",
        "The node accepts only new rooms"
      ],
      "answer": 1,
      "explain": "Draining lets existing calls finish while preventing new rooms from being assigned to that node."
    },
    {
      "q": "Why is a standard SFU relevant to HIPAA when carrying patient calls?",
      "choices": [
        "It has access to the media between encrypted connections",
        "Every UDP server stores video forever",
        "IP addresses are always medical records"
      ],
      "answer": 0,
      "explain": "A standard SFU terminates separate encrypted connections, so it can process the media content."
    },
    {
      "q": "Which measurement is most useful for investigating choppy audio on one call?",
      "choices": [
        "Only the app server's HTTP request count",
        "The DNS name of the website",
        "Per-call jitter, packet loss and round-trip time"
      ],
      "answer": 2,
      "explain": "Media-specific measurements show what happened to that participant's stream."
    }
  ],
  "sources": [
    {
      "label": "LiveKit: Distributed routing and draining",
      "href": "https://docs.livekit.io/transport/self-hosting/distributed/"
    },
    {
      "label": "MDN: RTCPeerConnection.getStats()",
      "href": "https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/getStats"
    },
    {
      "label": "eCFR: HIPAA Security Standards for electronic protected health information",
      "href": "https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-C/part-164/subpart-C"
    }
  ],
  "videos": [
    {
      "id": "kpd9kApUYdM",
      "title": "Making sense of WebRTC statistics",
      "caption": "Shows how to read WebRTC statistics when debugging calls. · Kranky Geek · 14:33"
    },
    {
      "id": "3fRw4uKakLM",
      "title": "Sean Dubois - Pion: Solving Production RTC problems with composable Go libraries",
      "caption": "A conference talk on solving production real-time communication problems. · CommCon · 37:54"
    }
  ]
};
