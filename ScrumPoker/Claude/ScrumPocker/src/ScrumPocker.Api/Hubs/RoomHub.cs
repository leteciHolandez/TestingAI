using Microsoft.AspNetCore.SignalR;

namespace ScrumPocker.Api.Hubs;

public interface IRoomHubClient
{
    Task ParticipantJoined(ParticipantJoinedMessage message);
    Task VoteUpdated(VoteUpdatedMessage message);
    Task VotesReset(VotesResetMessage message);
    Task RoomDeleted(RoomDeletedMessage message);
}

public record ParticipantJoinedMessage(string ParticipantId, string ParticipantName);
public record VoteUpdatedMessage(string ParticipantId, bool HasVoted);
public record VotesResetMessage();
public record RoomDeletedMessage();

public class RoomHub : Hub<IRoomHubClient>
{
    public async Task JoinRoom(string roomId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, roomId);
    }

    public async Task LeaveRoom(string roomId)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, roomId);
    }
}
