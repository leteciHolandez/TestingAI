using Microsoft.Extensions.DependencyInjection;
using ScrumPocker.Application.Services;

namespace ScrumPocker.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IRoomService, RoomService>();
        return services;
    }
}
