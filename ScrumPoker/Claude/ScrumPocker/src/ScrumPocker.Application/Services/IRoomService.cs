using ScrumPocker.Application.DTOs;

namespace ScrumPocker.Application.Services;

public interface IRoomService
{
    Task<CreateRoomResponse> CreateRoomAsync(CreateRoomRequest request, CancellationToken cancellationToken = default);
    Task<RoomDto?> GetRoomAsync(string roomId, CancellationToken cancellationToken = default);
    Task<JoinRoomResponse> JoinRoomAsync(string roomId, JoinRoomRequest request, CancellationToken cancellationToken = default);
    Task<RoomDto?> ReconnectAsync(string roomId, string participantId, CancellationToken cancellationToken = default);
    Task<RoomDto> VoteAsync(string roomId, string participantId, VoteRequest request, CancellationToken cancellationToken = default);
    Task<RoomDto> ResetVotesAsync(string roomId, string participantId, CancellationToken cancellationToken = default);
    Task DeleteRoomAsync(string roomId, string participantId, CancellationToken cancellationToken = default);
}
