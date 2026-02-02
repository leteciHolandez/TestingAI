using System;
using System.Threading;
using System.Threading.Tasks;
using MediatR;
using ScrumPoker.Domain.Repositories;

namespace ScrumPoker.Application.Rooms.Commands;

public record DeleteRoomCommand(Guid RoomId, Guid RequesterId) : IRequest;

public class DeleteRoomHandler : IRequestHandler<DeleteRoomCommand>
{
    private readonly IScrumRoomRepository _repository;

    public DeleteRoomHandler(IScrumRoomRepository repository)
    {
        _repository = repository;
    }

    public async Task Handle(DeleteRoomCommand request, CancellationToken cancellationToken)
    {
        var room = await _repository.GetByIdAsync(request.RoomId);
        if (room == null) return;

        if (room.AdminId != request.RequesterId)
        {
            throw new UnauthorizedAccessException("Only admin can delete room.");
        }

        await _repository.DeleteAsync(request.RoomId);
    }
}
