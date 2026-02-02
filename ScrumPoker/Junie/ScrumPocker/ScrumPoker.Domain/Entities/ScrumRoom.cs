using System;
using System.Collections.Generic;
using System.Linq;

namespace ScrumPoker.Domain.Entities;

public class ScrumRoom
{
    public Guid Id { get; private set; }
    public string Name { get; private set; } = null!;
    public Guid AdminId { get; private set; }
    private readonly List<Participant> _participants = new();
    public IReadOnlyCollection<Participant> Participants => _participants.AsReadOnly();

    private ScrumRoom() { } // For deserialization

    public ScrumRoom(Guid id, string name, Guid adminId)
    {
        Id = id;
        Name = name;
        AdminId = adminId;
    }

    public void AddParticipant(Guid userId, string name)
    {
        if (_participants.Any(p => p.Id == userId))
        {
            return;
        }

        _participants.Add(new Participant(userId, name));
    }

    public void SetVote(Guid userId, string voteValue)
    {
        var participant = _participants.FirstOrDefault(p => p.Id == userId);
        if (participant == null)
        {
            throw new InvalidOperationException("Participant not found in room.");
        }

        participant.SetVote(voteValue);
    }

    public void ResetVotes(Guid requesterId)
    {
        if (requesterId != AdminId)
        {
            throw new UnauthorizedAccessException("Only admin can reset votes.");
        }

        foreach (var participant in _participants)
        {
            participant.ClearVote();
        }
    }
}
