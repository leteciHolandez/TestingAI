namespace ScrumPocker.Application.DTOs;

public record ParticipantDto(
    string Id,
    string Name,
    string? Vote,
    bool HasVoted,
    DateTime JoinedAt,
    bool IsAdmin
);
