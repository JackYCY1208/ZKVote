// src/config/VotingABI.ts
export const VotingABI = [
  {
    "inputs": [
      { "name": "_title", "type": "string" },
      { "name": "_description", "type": "string" },
      { "name": "_startTime", "type": "uint256" },
      { "name": "_endTime", "type": "uint256" },
      { "name": "_candidates", "type": "string[]" }
    ],
    "name": "createVote",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "name": "voteId", "type": "uint256" },
      { "name": "candidateIndex", "type": "uint256" },
      { "name": "a", "type": "uint256[2]" },
      { "name": "b", "type": "uint256[2][2]" },
      { "name": "c", "type": "uint256[2]" },
      { "name": "publicSignals", "type": "uint256[2]" }
    ],
    "name": "castVote",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "name": "voteId", "type": "uint256" }],
    "name": "getVote",
    "outputs": [
      { "name": "title", "type": "string" },
      { "name": "description", "type": "string" },
      { "name": "startTime", "type": "uint256" },
      { "name": "endTime", "type": "uint256" },
      { "name": "candidates", "type": "string[]" },
      { "name": "voteCounts", "type": "uint256[]" },
      { "name": "totalVotes", "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "voteCount",
    "outputs": [{ "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  }
] as const;