namespace ScrumPocker.Application.DTOs;

public record CreateRoomRequest(string RoomName, string AdminName);

public record JoinRoomRequest(string ParticipantName);

public record VoteRequest(string Vote);
