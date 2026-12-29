import type { ModuleContent } from "../types";

export const moduleContent: ModuleContent = {
  "id": "09-jitter-congestion",
  "title": "Jitter, loss and congestion control",
  "lede": "Keeping live media smooth when the network misbehaves.",
  "diagramSvg": "<svg viewBox=\"0 0 340 160\" role=\"img\" aria-label=\"Congestion control loop\"><text x=\"80\" y=\"40\" text-anchor=\"middle\" fill=\"currentColor\">Sender</text><text x=\"260\" y=\"40\" text-anchor=\"middle\" fill=\"currentColor\">Receiver</text><text x=\"170\" y=\"100\" text-anchor=\"middle\" fill=\"currentColor\">Bandwidth estimator · RTCP</text></svg>",
  "body": [
    "Jitter is variation in packet arrival time. A jitter buffer waits briefly so playback stays smooth.",
    "FEC adds redundant data ahead of time. NACK asks for retransmission. Congestion control lowers bitrate when delay or loss rises."
  ],
  "takeaways": [
    "Jitter is variation in packet arrival time. A jitter buffer waits briefly to reorder packets and play them smoothly.",
    "A larger jitter buffer saves more late packets but adds delay to the conversation.",
    "FEC adds redundant data ahead of time; NACK asks for retransmission after a loss is detected.",
    "Bandwidth estimation uses feedback about delay and loss to adjust how much data the sender transmits."
  ],
  "quiz": [
    {
      "q": "What is the trade-off of increasing the jitter buffer?",
      "choices": [
        "Fewer late packets, but more delay",
        "More late packets and less delay",
        "No effect on audio"
      ],
      "answer": 0,
      "explain": "Waiting longer lets more delayed packets arrive in time, but everything is played later."
    },
    {
      "q": "How does FEC recover lost data?",
      "choices": [
        "It asks the sender to resend every packet",
        "It reconstructs data from redundant information sent beforehand",
        "It switches the whole call to TCP"
      ],
      "answer": 1,
      "explain": "Forward error correction adds redundancy, using some extra bandwidth to avoid waiting for retransmission."
    },
    {
      "q": "Packet delays keep increasing during a video call. What should congestion control usually do?",
      "choices": [
        "Send more packets immediately",
        "Disable encryption",
        "Reduce the sending bitrate"
      ],
      "answer": 2,
      "explain": "Growing delay often means queues are building up. Sending less lets the queue drain."
    }
  ],
  "sources": [
    {
      "label": "RFC 3550: RTP and RTCP",
      "href": "https://www.rfc-editor.org/rfc/rfc3550.html"
    },
    {
      "label": "RFC 4585: Extended RTP profile for RTCP feedback",
      "href": "https://www.rfc-editor.org/rfc/rfc4585.html"
    },
    {
      "label": "RFC 8888: RTCP feedback for congestion control",
      "href": "https://www.rfc-editor.org/rfc/rfc8888.html"
    },
    {
      "label": "RFC 5109: Generic forward error correction for RTP",
      "href": "https://www.rfc-editor.org/rfc/rfc5109.html"
    }
  ],
  "videos": [
    {
      "id": "hw1pKiKyXlQ",
      "title": "The jitter buffer: why your audio is late on purpose",
      "caption": "Explains why receivers deliberately delay audio to smooth out jitter. · Tsahi Levent-Levi · 3:26"
    }
  ],
  "playground": {
    "href": "/play/loopback/",
    "label": "Watch live loopback stats"
  }
};
