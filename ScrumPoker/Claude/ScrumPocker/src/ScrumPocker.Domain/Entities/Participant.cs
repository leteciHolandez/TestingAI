using ScrumPocker.Domain.ValueObjects;

namespace ScrumPocker.Domain.Entities;

public class Participant
{
    public ParticipantId Id { get; private set; }
    public string Name { get; private set; } = null!;
    public Vote Vote { get; private set; }
    public DateTime JoinedAt { get; private set; }
    public bool IsAdmin { get; private set; }

    private Participant() { }

    public static Participant Create(string name, bool isAdmin = false)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Participant name cannot be empty", nameof(name));

        return new Participant
        {
            Id = ParticipantId.New(),
            Name = name.Trim(),
            Vote = Vote.Empty,
            JoinedAt = DateTime.UtcNow,
            IsAdmin = isAdmin
        };
    }

    public static Participant Restore(ParticipantId id, string name, Vote vote, DateTime joinedAt, bool isAdmin)
    {
        return new Participant
        {
            Id = id,
            Name = name,
            Vote = vote,
            JoinedAt = joinedAt,
            IsAdmin = isAdmin
        };
    }

    public void CastVote(Vote vote)
    {
        Vote = vote;
    }

    public void ResetVote()
    {
        Vote = Vote.Empty;
    }
}
