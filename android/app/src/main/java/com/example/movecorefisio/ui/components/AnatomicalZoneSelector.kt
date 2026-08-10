package com.example.movecorefisio.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccessibilityNew
import androidx.compose.material.icons.filled.DirectionsRun
import androidx.compose.material.icons.filled.FitnessCenter
import androidx.compose.material.icons.filled.Healing
import androidx.compose.material.icons.filled.MedicalServices
import androidx.compose.material.icons.filled.MonitorHeart
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Psychology
import androidx.compose.material.icons.filled.SelfImprovement
import androidx.compose.material.icons.filled.SportsGymnastics
import androidx.compose.material.icons.filled.WavingHand
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.movecorefisio.ui.theme.GlassStroke
import com.example.movecorefisio.ui.theme.PrimaryContainer
import com.example.movecorefisio.ui.theme.SurfaceContainer
import com.example.movecorefisio.ui.theme.TextPrimary
import com.example.movecorefisio.ui.theme.TextSecondary

data class AnatomicalZone(
    val id: String,
    val name: String,
    val icon: ImageVector
)

val ANATOMICAL_ZONES = listOf(
    AnatomicalZone("cabeza", "Cabeza", Icons.Default.Psychology),
    AnatomicalZone("cuello", "Cuello", Icons.Default.SelfImprovement),
    AnatomicalZone("hombro", "Hombro", Icons.Default.FitnessCenter),
    AnatomicalZone("codo", "Codo", Icons.Default.SportsGymnastics),
    AnatomicalZone("muneca", "Muñeca", Icons.Default.WavingHand),
    AnatomicalZone("dorsal", "Dorsal", Icons.Default.AccessibilityNew),
    AnatomicalZone("lumbar", "Lumbar", Icons.Default.Person),
    AnatomicalZone("cadera", "Cadera", Icons.Default.DirectionsRun),
    AnatomicalZone("rodilla", "Rodilla", Icons.Default.Healing),
    AnatomicalZone("tobillo", "Tobillo", Icons.Default.MedicalServices),
    AnatomicalZone("pie", "Pie", Icons.Default.MonitorHeart)
)

/**
 * Grid selector for anatomical zones.
 */
@Composable
fun AnatomicalZoneSelector(
    selectedZone: String?,
    onZoneSelected: (AnatomicalZone) -> Unit,
    modifier: Modifier = Modifier,
    columns: Int = 3
) {
    LazyVerticalGrid(
        columns = GridCells.Fixed(columns),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
        modifier = modifier
    ) {
        items(ANATOMICAL_ZONES) { zone ->
            val isSelected = selectedZone == zone.id
            val borderColor = if (isSelected) PrimaryContainer else GlassStroke
            val bgColor = if (isSelected) SurfaceContainer.copy(alpha = 0.9f) else SurfaceContainer.copy(alpha = 0.6f)
            val iconColor = if (isSelected) PrimaryContainer else TextSecondary

            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(16.dp))
                    .background(bgColor)
                    .border(1.dp, borderColor, RoundedCornerShape(16.dp))
                    .clickable { onZoneSelected(zone) }
                    .padding(12.dp),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(
                        imageVector = zone.icon,
                        contentDescription = zone.name,
                        tint = iconColor,
                        modifier = Modifier.size(24.dp)
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = zone.name,
                        style = MaterialTheme.typography.bodySmall,
                        color = if (isSelected) TextPrimary else TextSecondary,
                        maxLines = 1
                    )
                }
            }
        }
    }
}

/**
 * Dropdown selector for anatomical zones.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AnatomicalZoneDropdown(
    selectedZone: String?,
    onZoneSelected: (AnatomicalZone) -> Unit,
    modifier: Modifier = Modifier
) {
    var expanded by remember { mutableStateOf(false) }
    val selectedOptionText = ANATOMICAL_ZONES.find { it.id == selectedZone }?.name ?: "Seleccionar Zona"

    ExposedDropdownMenuBox(
        expanded = expanded,
        onExpandedChange = { expanded = !expanded },
        modifier = modifier
    ) {
        OutlinedTextField(
            readOnly = true,
            value = selectedOptionText,
            onValueChange = { },
            label = { Text("Zona Anatómica", color = TextSecondary) },
            trailingIcon = {
                ExposedDropdownMenuDefaults.TrailingIcon(expanded = expanded)
            },
            colors = androidx.compose.material3.OutlinedTextFieldDefaults.colors(
                focusedBorderColor = PrimaryContainer,
                unfocusedBorderColor = GlassStroke,
                focusedTextColor = TextPrimary,
                unfocusedTextColor = TextPrimary
            ),
            modifier = Modifier.menuAnchor().fillMaxWidth(),
            shape = RoundedCornerShape(16.dp)
        )
        ExposedDropdownMenu(
            expanded = expanded,
            onDismissRequest = { expanded = false },
            modifier = Modifier.background(SurfaceContainer)
        ) {
            ANATOMICAL_ZONES.forEach { selectionOption ->
                DropdownMenuItem(
                    text = { Text(selectionOption.name, color = TextPrimary) },
                    onClick = {
                        onZoneSelected(selectionOption)
                        expanded = false
                    }
                )
            }
        }
    }
}

