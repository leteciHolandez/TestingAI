namespace ScrumPocker.Application.DTOs;

public record CreateRoomResponse(
    RoomDto Room,
    string AdminParticipantId
);

public record JoinRoomResponse(
    RoomDto Room,
    string ParticipantId
);
