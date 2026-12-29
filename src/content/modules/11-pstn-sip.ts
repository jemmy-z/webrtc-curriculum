import type { ModuleContent } from "../types";

export const moduleContent: ModuleContent = {
  "id": "11-pstn-sip",
  "title": "The telephone network",
  "lede": "SIP, the PSTN, and where Twilio and Vonage fit.",
  "diagramSvg": "<svg viewBox=\"0 0 340 160\" role=\"img\" aria-label=\"SIP then RTP\"><text x=\"170\" y=\"40\" text-anchor=\"middle\" fill=\"currentColor\">SIP INVITE →</text><text x=\"170\" y=\"80\" text-anchor=\"middle\" fill=\"currentColor\">← SIP 200 OK</text><text x=\"170\" y=\"120\" text-anchor=\"middle\" fill=\"currentColor\">RTP audio, both ways</text></svg>",
  "body": [
    "The PSTN is the traditional telephone network. SIP starts, modifies, and ends IP calls. RTP usually carries the audio.",
    "Twilio and Vonage are public examples of carriers that provide numbers, SIP trunks, and PSTN connectivity. STIR/SHAKEN and E911 are regulatory duties."
  ],
  "takeaways": [
    "The PSTN is the traditional telephone network; SIP is a signaling protocol used to start, modify and end IP calls.",
    "A SIP trunk connects an organization's systems to a telephone carrier over IP.",
    "An SBC or SIP gateway sits at the boundary between networks and controls the connection.",
    "Twilio and Vonage provide carrier connectivity, phone numbers and related telephony services.",
    "Running your own WebRTC server does not by itself connect you to the telephone network."
  ],
  "quiz": [
    {
      "q": "Which SIP message starts a call?",
      "choices": [
        "BYE",
        "INVITE",
        "ACK"
      ],
      "answer": 1,
      "explain": "SIP INVITE asks to establish a session. BYE ends it."
    },
    {
      "q": "What carries the conversation's audio after the call is established?",
      "choices": [
        "DNS",
        "Only SIP INVITE messages",
        "RTP, usually"
      ],
      "answer": 2,
      "explain": "SIP negotiates the session, and RTP normally carries the audio."
    },
    {
      "q": "Why keep a carrier when building your own SFU?",
      "choices": [
        "To reach ordinary phone numbers on the PSTN",
        "SFUs cannot forward audio",
        "Browsers cannot use UDP"
      ],
      "answer": 0,
      "explain": "A carrier provides numbers and interconnection with the public telephone network."
    }
  ],
  "sources": [
    {
      "label": "RFC 3261: Session Initiation Protocol",
      "href": "https://www.rfc-editor.org/rfc/rfc3261.html"
    },
    {
      "label": "Twilio: Elastic SIP Trunking",
      "href": "https://www.twilio.com/docs/sip-trunking"
    },
    {
      "label": "Vonage: SIP overview",
      "href": "https://developer.vonage.com/en/sip/overview"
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
      "id": "n_b2sJP2pBk",
      "title": "What is VoIP?",
      "caption": "An animated introduction to voice over IP. · PowerCert Animated Videos · 7:34"
    },
    {
      "id": "T35t4czfWJo",
      "title": "Integrate WebRTC, AI with POTS and old school mobile using Asterisk - Jöran Vinzens",
      "caption": "A conference talk connecting WebRTC and AI to traditional telephone calls. · CommCon · 19:57"
    }
  ]
};
