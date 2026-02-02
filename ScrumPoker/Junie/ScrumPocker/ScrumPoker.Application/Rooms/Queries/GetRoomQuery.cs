using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using MediatR;
using ScrumPoker.Application.Rooms.DTOs;
using ScrumPoker.Domain.Repositories;

namespace ScrumPoker.Application.Rooms.Queries;

public record GetRoomQuery(Guid RoomId) : IRequest<RoomDto?>;

public class GetRoomHandler : IRequestHandler<GetRoomQuery, RoomDto?>
{
    private readonly IScrumRoomRepository _repository;

    public GetRoomHandler(IScrumRoomRepository repository)
    {
        _repository = repository;
    }

    public async Task<RoomDto?> Handle(GetRoomQuery request, CancellationToken cancellationToken)
    {
        var room = await _repository.GetByIdAsync(request.RoomId);
        if (room == null) return null;

        return new RoomDto(
            room.Id,
            room.Name,
            room.AdminId,
            room.Participants.Select(p => new ParticipantDto(p.Id, p.Name, p.CurrentVote)).ToList()
        );
    }
}
