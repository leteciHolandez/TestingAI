using System;
using System.Threading;
using System.Threading.Tasks;
using MediatR;
using ScrumPoker.Domain.Entities;
using ScrumPoker.Domain.Repositories;

namespace ScrumPoker.Application.Rooms.Commands;

public record CreateRoomCommand(string Name, Guid AdminId, string AdminName) : IRequest<Guid>;

public class CreateRoomHandler : IRequestHandler<CreateRoomCommand, Guid>
{
    private readonly IScrumRoomRepository _repository;

    public CreateRoomHandler(IScrumRoomRepository repository)
    {
        _repository = repository;
    }

    public async Task<Guid> Handle(CreateRoomCommand request, CancellationToken cancellationToken)
    {
        var room = new ScrumRoom(Guid.NewGuid(), request.Name, request.AdminId);
        room.AddParticipant(request.AdminId, request.AdminName);
        await _repository.SaveAsync(room);
        return room.Id;
    }
}
