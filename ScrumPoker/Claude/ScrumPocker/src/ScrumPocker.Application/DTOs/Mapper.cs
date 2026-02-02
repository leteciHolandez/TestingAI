using ScrumPocker.Domain.Entities;

namespace ScrumPocker.Application.DTOs;

public static class Mapper
{
    public static RoomDto ToDto(ScrumRoom room)
    {
        return new RoomDto(
            room.Id.ToString(),
            room.Name,
            room.AdminId.ToString(),
            room.CreatedAt,
            room.Participants.Select(ToDto).ToList()
        );
    }

    public static ParticipantDto ToDto(Participant participant)
    {
        return new ParticipantDto(
            participant.Id.ToString(),
            participant.Name,
            participant.Vote.Value,
            participant.Vote.HasVoted,
            participant.JoinedAt,
            participant.IsAdmin
        );
    }
}
