using System;
using System.Linq;

namespace ScrumPoker.Domain.Entities;

public class Participant
{
    public Guid Id { get; private set; }
    public string Name { get; private set; } = null!;
    public string? CurrentVote { get; private set; }

    private Participant() { } // For deserialization

    public Participant(Guid id, string name)
    {
        Id = id;
        Name = name;
    }

    public void SetVote(string voteValue)
    {
        // Allowed values: 0.5, 1, 3, 5, 8, 15, infinity
        var allowedVotes = new[] { "0.5", "1", "3", "5", "8", "15", "infinity" };
        if (!allowedVotes.Contains(voteValue))
        {
             throw new ArgumentException("Invalid vote value.");
        }
        CurrentVote = voteValue;
    }

    public void ClearVote()
    {
        CurrentVote = null;
    }
}
