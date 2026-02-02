using System;
using System.Threading;
using System.Threading.Tasks;
using MediatR;
using ScrumPoker.Domain.Repositories;

namespace ScrumPoker.Application.Rooms.Commands;

public record ResetVotesCommand(Guid RoomId, Guid RequesterId) : IRequest;

public class ResetVotesHandler : IRequestHandler<ResetVotesCommand>
{
    private readonly IScrumRoomRepository _repository;

    public ResetVotesHandler(IScrumRoomRepository repository)
    {
        _repository = repository;
    }

    public async Task Handle(ResetVotesCommand request, CancellationToken cancellationToken)
    {
        var room = await _repository.GetByIdAsync(request.RoomId);
        if (room == null) throw new Exception("Room not found");

        room.ResetVotes(request.RequesterId);
        await _repository.SaveAsync(room);
    }
}
