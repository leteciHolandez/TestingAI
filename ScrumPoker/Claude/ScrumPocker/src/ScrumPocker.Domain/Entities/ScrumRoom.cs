using ScrumPocker.Domain.ValueObjects;

namespace ScrumPocker.Domain.Entities;

public class ScrumRoom
{
    private readonly List<Participant> _participants = new();

    public RoomId Id { get; private set; }
    public string Name { get; private set; } = null!;
    public ParticipantId AdminId { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public IReadOnlyList<Participant> Participants => _participants.AsReadOnly();

    private ScrumRoom() { }

    public static ScrumRoom Create(string name, string adminName)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Room name cannot be empty", nameof(name));

        var admin = Participant.Create(adminName, isAdmin: true);

        var room = new ScrumRoom
        {
            Id = RoomId.New(),
            Name = name.Trim(),
            CreatedAt = DateTime.UtcNow,
            AdminId = admin.Id
        };

        room._participants.Add(admin);
        return room;
    }

    public static ScrumRoom Restore(RoomId id, string name, ParticipantId adminId, DateTime createdAt, List<Participant> participants)
    {
        var room = new ScrumRoom
        {
            Id = id,
            Name = name,
            AdminId = adminId,
            CreatedAt = createdAt
        };
        room._participants.AddRange(participants);
        return room;
    }

    public Participant AddParticipant(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Participant name cannot be empty", nameof(name));

        var existingParticipant = _participants.FirstOrDefault(p =>
            p.Name.Equals(name.Trim(), StringComparison.OrdinalIgnoreCase));

        if (existingParticipant is not null)
            throw new InvalidOperationException($"Participant with name '{name}' already exists in the room");

        var participant = Participant.Create(name);
        _participants.Add(participant);
        return participant;
    }

    public Participant? GetParticipant(ParticipantId participantId)
    {
        return _participants.FirstOrDefault(p => p.Id == participantId);
    }

    public void Vote(ParticipantId participantId, Vote vote)
    {
        var participant = GetParticipant(participantId)
            ?? throw new InvalidOperationException($"Participant not found in the room");

        participant.CastVote(vote);
    }

    public void ResetVotes(ParticipantId requesterId)
    {
        if (requesterId != AdminId)
            throw new UnauthorizedAccessException("Only the admin can reset votes");

        foreach (var participant in _participants)
        {
            participant.ResetVote();
        }
    }

    public bool IsAdmin(ParticipantId participantId)
    {
        return participantId == AdminId;
    }

    public Participant? ReconnectParticipant(ParticipantId participantId)
    {
        return GetParticipant(participantId);
    }
}
