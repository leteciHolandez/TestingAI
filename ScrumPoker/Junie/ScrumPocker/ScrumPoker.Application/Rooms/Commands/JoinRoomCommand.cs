using System;
using System.Threading;
using System.Threading.Tasks;
using MediatR;
using ScrumPoker.Domain.Repositories;

namespace ScrumPoker.Application.Rooms.Commands;

public record JoinRoomCommand(Guid RoomId, Guid UserId, string Name) : IRequest;

public class JoinRoomHandler : IRequestHandler<JoinRoomCommand>
{
    private readonly IScrumRoomRepository _repository;

    public JoinRoomHandler(IScrumRoomRepository repository)
    {
        _repository = repository;
    }

    public async Task Handle(JoinRoomCommand request, CancellationToken cancellationToken)
    {
        var room = await _repository.GetByIdAsync(request.RoomId);
        if (room == null) throw new Exception("Room not found");

        room.AddParticipant(request.UserId, request.Name);
        await _repository.SaveAsync(room);
    }
}
