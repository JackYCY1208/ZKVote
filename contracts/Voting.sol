// contracts/Voting.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Voting {
    struct Vote {
        string title;
        string description;
        uint256 startTime;
        uint256 endTime;
        string[] candidates;
        uint256[] voteCounts;
        uint256 totalVotes;
        address creator;
    }

    Vote[] public votes;
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    event VoteCreated(uint256 voteId, string title, address creator);
    event VoteCast(uint256 voteId, uint256 candidateIndex, address voter);

    function createVote(
        string memory _title,
        string memory _description,
        uint256 _startTime,
        uint256 _endTime,
        string[] memory _candidates
    ) public {
        require(_startTime > block.timestamp, "Start time must be in future");
        require(_endTime > _startTime, "End time must be after start");

        uint256[] memory emptyVotes = new uint256[](_candidates.length);

        votes.push(Vote({
            title: _title,
            description: _description,
            startTime: _startTime,
            endTime: _endTime,
            candidates: _candidates,
            voteCounts: emptyVotes,
            totalVotes: 0,
            creator: msg.sender
        }));

        emit VoteCreated(votes.length - 1, _title, msg.sender);
    }

    function castVote(
        uint256 voteId,
        uint256 candidateIndex,
        uint256[2] calldata /* a */,      // zk-Proof 參數（暫時不使用）
        uint256[2][2] calldata /* b */,
        uint256[2] calldata /* c */,
        uint256[2] calldata /* publicSignals */
    ) public {
        require(voteId < votes.length, "Vote does not exist");
        Vote storage v = votes[voteId];
        require(block.timestamp >= v.startTime, "Voting not started");
        require(block.timestamp <= v.endTime, "Voting ended");
        require(!hasVoted[voteId][msg.sender], "Already voted");
        require(candidateIndex < v.candidates.length, "Invalid candidate");

        // TODO: 之後加入 zk-SNARK Verifier 驗證 Proof

        v.voteCounts[candidateIndex] += 1;
        v.totalVotes += 1;
        hasVoted[voteId][msg.sender] = true;

        emit VoteCast(voteId, candidateIndex, msg.sender);
    }

    function getVote(uint256 voteId) public view returns (
        string memory title,
        string memory description,
        uint256 startTime,
        uint256 endTime,
        string[] memory candidates,
        uint256[] memory voteCounts,
        uint256 totalVotes
    ) {
        Vote storage v = votes[voteId];
        return (
            v.title,
            v.description,
            v.startTime,
            v.endTime,
            v.candidates,
            v.voteCounts,
            v.totalVotes
        );
    }

    function voteCount() public view returns (uint256) {
        return votes.length;
    }
}