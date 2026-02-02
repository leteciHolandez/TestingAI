using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using ScrumPocker.Api.Hubs;
using ScrumPocker.Application.DTOs;
using ScrumPocker.Application.Services;

namespace ScrumPocker.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RoomsController : ControllerBase
{
    private readonly IRoomService _roomService;
    private readonly IHubContext<RoomHub, IRoomHubClient> _hubContext;
    private const string ParticipantCookiePrefix = "participant_";
    private const string AdminCookiePrefix = "admin_";

    public RoomsController(IRoomService roomService, IHubContext<RoomHub, IRoomHubClient> hubContext)
    {
        _roomService = roomService;
        _hubContext = hubContext;
    }

    [HttpPost]
    public async Task<ActionResult<CreateRoomResponse>> CreateRoom([FromBody] CreateRoomRequest request, CancellationToken cancellationToken)
    {
        try
        {
            var response = await _roomService.CreateRoomAsync(request, cancellationToken);

            SetParticipantCookie(response.Room.Id, response.AdminParticipantId);
            SetAdminCookie(response.Room.Id, response.AdminParticipantId);

            return Ok(response);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpGet("{roomId}")]
    public async Task<ActionResult<RoomDto>> GetRoom(string roomId, CancellationToken cancellationToken)
    {
        var participantId = GetParticipantCookie(roomId);

        if (string.IsNullOrEmpty(participantId))
        {
            var room = await _roomService.GetRoomAsync(roomId, cancellationToken);
            if (room is null)
                return NotFound(new { error = "Room not found" });
            return Ok(room);
        }

        var roomWithParticipant = await _roomService.ReconnectAsync(roomId, participantId, cancellationToken);
        if (roomWithParticipant is null)
        {
            ClearParticipantCookie(roomId);
            ClearAdminCookie(roomId);
            var room = await _roomService.GetRoomAsync(roomId, cancellationToken);
            if (room is null)
                return NotFound(new { error = "Room not found" });
            return Ok(room);
        }

        return Ok(roomWithParticipant);
    }

    [HttpPost("{roomId}/join")]
    public async Task<ActionResult<JoinRoomResponse>> JoinRoom(string roomId, [FromBody] JoinRoomRequest request, CancellationToken cancellationToken)
    {
        try
        {
            var existingParticipantId = GetParticipantCookie(roomId);
            if (!string.IsNullOrEmpty(existingParticipantId))
            {
                var existingRoom = await _roomService.ReconnectAsync(roomId, existingParticipantId, cancellationToken);
                if (existingRoom is not null)
                {
                    return Ok(new JoinRoomResponse(existingRoom, existingParticipantId));
                }
            }

            var response = await _roomService.JoinRoomAsync(roomId, request, cancellationToken);

            SetParticipantCookie(roomId, response.ParticipantId);

            var participant = response.Room.Participants.First(p => p.Id == response.ParticipantId);
            await _hubContext.Clients.Group(roomId).ParticipantJoined(
                new ParticipantJoinedMessage(participant.Id, participant.Name));

            return Ok(response);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpPost("{roomId}/vote")]
    public async Task<ActionResult<RoomDto>> Vote(string roomId, [FromBody] VoteRequest request, CancellationToken cancellationToken)
    {
        try
        {
            var participantId = GetParticipantCookie(roomId);
            if (string.IsNullOrEmpty(participantId))
                return Unauthorized(new { error = "You are not a participant of this room" });

            var room = await _roomService.VoteAsync(roomId, participantId, request, cancellationToken);

            await _hubContext.Clients.Group(roomId).VoteUpdated(
                new VoteUpdatedMessage(participantId, true));

            return Ok(room);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpPost("{roomId}/reset")]
    public async Task<ActionResult<RoomDto>> ResetVotes(string roomId, CancellationToken cancellationToken)
    {
        try
        {
            var participantId = GetAdminCookie(roomId);
            if (string.IsNullOrEmpty(participantId))
                return Unauthorized(new { error = "Only the admin can reset votes" });

            var room = await _roomService.ResetVotesAsync(roomId, participantId, cancellationToken);

            await _hubContext.Clients.Group(roomId).VotesReset(new VotesResetMessage());

            return Ok(room);
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(new { error = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { error = ex.Message });
        }
    }

    [HttpDelete("{roomId}")]
    public async Task<ActionResult> DeleteRoom(string roomId, CancellationToken cancellationToken)
    {
        try
        {
            var participantId = GetAdminCookie(roomId);
            if (string.IsNullOrEmpty(participantId))
                return Unauthorized(new { error = "Only the admin can delete the room" });

            await _roomService.DeleteRoomAsync(roomId, participantId, cancellationToken);

            await _hubContext.Clients.Group(roomId).RoomDeleted(new RoomDeletedMessage());

            ClearParticipantCookie(roomId);
            ClearAdminCookie(roomId);

            return NoContent();
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(new { error = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { error = ex.Message });
        }
    }

    [HttpGet("{roomId}/status")]
    public ActionResult GetStatus(string roomId)
    {
        var participantId = GetParticipantCookie(roomId);
        var adminId = GetAdminCookie(roomId);

        return Ok(new
        {
            isParticipant = !string.IsNullOrEmpty(participantId),
            isAdmin = !string.IsNullOrEmpty(adminId),
            participantId,
            adminId
        });
    }

    private void SetParticipantCookie(string roomId, string participantId)
    {
        Response.Cookies.Append($"{ParticipantCookiePrefix}{roomId}", participantId, new CookieOptions
        {
            HttpOnly = true,
            Secure = false,
            SameSite = SameSiteMode.Lax,
            Expires = DateTimeOffset.UtcNow.AddDays(7)
        });
    }

    private void SetAdminCookie(string roomId, string adminId)
    {
        Response.Cookies.Append($"{AdminCookiePrefix}{roomId}", adminId, new CookieOptions
        {
            HttpOnly = true,
            Secure = false,
            SameSite = SameSiteMode.Lax,
            Expires = DateTimeOffset.UtcNow.AddDays(7)
        });
    }

    private string? GetParticipantCookie(string roomId)
    {
        return Request.Cookies[$"{ParticipantCookiePrefix}{roomId}"];
    }

    private string? GetAdminCookie(string roomId)
    {
        return Request.Cookies[$"{AdminCookiePrefix}{roomId}"];
    }

    private void ClearParticipantCookie(string roomId)
    {
        Response.Cookies.Delete($"{ParticipantCookiePrefix}{roomId}");
    }

    private void ClearAdminCookie(string roomId)
    {
        Response.Cookies.Delete($"{AdminCookiePrefix}{roomId}");
    }
}
