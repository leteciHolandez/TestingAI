using System;
using System.Threading.Tasks;
using ScrumPoker.Domain.Entities;

namespace ScrumPoker.Domain.Repositories;

public interface IScrumRoomRepository
{
    Task<ScrumRoom?> GetByIdAsync(Guid id);
    Task SaveAsync(ScrumRoom room);
    Task DeleteAsync(Guid id);
}
