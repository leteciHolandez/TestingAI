using System;
using System.Threading;
using System.Threading.Tasks;
using MediatR;
using ScrumPoker.Domain.Repositories;

namespace ScrumPoker.Application.Rooms.Commands;

public record VoteCommand(Guid RoomId, Guid UserId, string VoteValue) : IRequest;

public class VoteHandler : IRequestHandler<VoteCommand>
{
    private readonly IScrumRoomRepository _repository;

    public VoteHandler(IScrumRoomRepository repository)
    {
        _repository = repository;
    }

    public async Task Handle(VoteCommand request, CancellationToken cancellationToken)
    {
        var room = await _repository.GetByIdAsync(request.RoomId);
        if (room == null) throw new Exception("Room not found");

        room.SetVote(request.UserId, request.VoteValue);
        await _repository.SaveAsync(room);
    }
}
