using ScrumPocker.Domain.Entities;
using ScrumPocker.Domain.ValueObjects;

namespace ScrumPocker.Domain.Repositories;

public interface IScrumRoomRepository
{
    Task<ScrumRoom?> GetByIdAsync(RoomId id, CancellationToken cancellationToken = default);
    Task SaveAsync(ScrumRoom room, CancellationToken cancellationToken = default);
    Task DeleteAsync(RoomId id, CancellationToken cancellationToken = default);
    Task<bool> ExistsAsync(RoomId id, CancellationToken cancellationToken = default);
}
