using ScrumPocker.Application.DTOs;
using ScrumPocker.Domain.Entities;
using ScrumPocker.Domain.Repositories;
using ScrumPocker.Domain.ValueObjects;

namespace ScrumPocker.Application.Services;

public class RoomService : IRoomService
{
    private readonly IScrumRoomRepository _repository;

    public RoomService(IScrumRoomRepository repository)
    {
        _repository = repository;
    }

    public async Task<CreateRoomResponse> CreateRoomAsync(CreateRoomRequest request, CancellationToken cancellationToken = default)
    {
        var room = ScrumRoom.Create(request.RoomName, request.AdminName);
        await _repository.SaveAsync(room, cancellationToken);

        var admin = room.Participants.First(p => p.IsAdmin);
        return new CreateRoomResponse(Mapper.ToDto(room), admin.Id.ToString());
    }

    public async Task<RoomDto?> GetRoomAsync(string roomId, CancellationToken cancellationToken = default)
    {
        if (!RoomId.TryParse(roomId, out var id))
            return null;

        var room = await _repository.GetByIdAsync(id, cancellationToken);
        return room is null ? null : Mapper.ToDto(room);
    }

    public async Task<JoinRoomResponse> JoinRoomAsync(string roomId, JoinRoomRequest request, CancellationToken cancellationToken = default)
    {
        if (!RoomId.TryParse(roomId, out var id))
            throw new ArgumentException("Invalid room ID");

        var room = await _repository.GetByIdAsync(id, cancellationToken)
            ?? throw new InvalidOperationException("Room not found");

        var participant = room.AddParticipant(request.ParticipantName);
        await _repository.SaveAsync(room, cancellationToken);

        return new JoinRoomResponse(Mapper.ToDto(room), participant.Id.ToString());
    }

    public async Task<RoomDto?> ReconnectAsync(string roomId, string participantId, CancellationToken cancellationToken = default)
    {
        if (!RoomId.TryParse(roomId, out var id))
            return null;

        if (!ParticipantId.TryParse(participantId, out var pId))
            return null;

        var room = await _repository.GetByIdAsync(id, cancellationToken);
        if (room is null)
            return null;

        var participant = room.ReconnectParticipant(pId);
        if (participant is null)
            return null;

        return Mapper.ToDto(room);
    }

    public async Task<RoomDto> VoteAsync(string roomId, string participantId, VoteRequest request, CancellationToken cancellationToken = default)
    {
        if (!RoomId.TryParse(roomId, out var id))
            throw new ArgumentException("Invalid room ID");

        if (!ParticipantId.TryParse(participantId, out var pId))
            throw new ArgumentException("Invalid participant ID");

        var room = await _repository.GetByIdAsync(id, cancellationToken)
            ?? throw new InvalidOperationException("Room not found");

        var vote = Vote.Create(request.Vote);
        room.Vote(pId, vote);
        await _repository.SaveAsync(room, cancellationToken);

        return Mapper.ToDto(room);
    }

    public async Task<RoomDto> ResetVotesAsync(string roomId, string participantId, CancellationToken cancellationToken = default)
    {
        if (!RoomId.TryParse(roomId, out var id))
            throw new ArgumentException("Invalid room ID");

        if (!ParticipantId.TryParse(participantId, out var pId))
            throw new ArgumentException("Invalid participant ID");

        var room = await _repository.GetByIdAsync(id, cancellationToken)
            ?? throw new InvalidOperationException("Room not found");

        room.ResetVotes(pId);
        await _repository.SaveAsync(room, cancellationToken);

        return Mapper.ToDto(room);
    }

    public async Task DeleteRoomAsync(string roomId, string participantId, CancellationToken cancellationToken = default)
    {
        if (!RoomId.TryParse(roomId, out var id))
            throw new ArgumentException("Invalid room ID");

        if (!ParticipantId.TryParse(participantId, out var pId))
            throw new ArgumentException("Invalid participant ID");

        var room = await _repository.GetByIdAsync(id, cancellationToken)
            ?? throw new InvalidOperationException("Room not found");

        if (!room.IsAdmin(pId))
            throw new UnauthorizedAccessException("Only the admin can delete the room");

        await _repository.DeleteAsync(id, cancellationToken);
    }
}
