namespace ScrumPocker.Application.DTOs;

public record RoomDto(
    string Id,
    string Name,
    string AdminId,
    DateTime CreatedAt,
    List<ParticipantDto> Participants
);
