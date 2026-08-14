package com.example.movecorefisio.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Accessibility
import androidx.compose.material.icons.automirrored.filled.DirectionsWalk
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
import com.example.movecorefisio.ui.theme.GlassStroke
import com.example.movecorefisio.ui.theme.PrimaryContainer
import com.example.movecorefisio.ui.theme.Primary
import com.example.movecorefisio.ui.theme.SurfaceContainerHigh
import com.example.movecorefisio.ui.theme.Teal50
import com.example.movecorefisio.ui.theme.TextPrimary
import com.example.movecorefisio.ui.theme.TextSecondary

data class AnatomicalZone(
    val id: String,
    val name: String,
    val icon: ImageVector
)

val ANATOMICAL_ZONES = listOf(
    AnatomicalZone("cabeza", "Cabeza", Icons.Default.Accessibility),
    AnatomicalZone("cuello", "Cuello", Icons.Default.AccessibilityNew),
    AnatomicalZone("hombro", "Hombro", Icons.Default.Accessibility),
    AnatomicalZone("codo", "Codo", Icons.Default.AccessibilityNew),
    AnatomicalZone("muneca", "Muñeca", Icons.Default.WavingHand),
    AnatomicalZone("dorsal", "Dorsal", Icons.Default.Accessibility),
    AnatomicalZone("lumbar", "Lumbar", Icons.Default.AccessibilityNew),
    AnatomicalZone("cadera", "Cadera", Icons.AutoMirrored.Filled.DirectionsWalk),
    AnatomicalZone("rodilla", "Rodilla", Icons.AutoMirrored.Filled.DirectionsWalk),
    AnatomicalZone("tobillo", "Tobillo", Icons.AutoMirrored.Filled.DirectionsWalk),
    AnatomicalZone("pie", "Pie", Icons.AutoMirrored.Filled.DirectionsWalk)
)

/**
 * Rejilla estática para seleccionar zonas anatómicas. 
 * Evita el uso de LazyVerticalGrid para prevenir errores de anidamiento de scroll.
 */
@Composable
fun AnatomicalZoneSelector(
    selectedZone: String?,
    onZoneSelected: (AnatomicalZone) -> Unit,
    modifier: Modifier = Modifier,
    columns: Int = 3
) {
    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        ANATOMICAL_ZONES.chunked(columns).forEach { rowZones ->
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                rowZones.forEach { zone ->
                    val isSelected = selectedZone == zone.id
                    val borderColor = if (isSelected) Primary else GlassStroke
                    val bgColor = if (isSelected) Teal50 else SurfaceContainerHigh
                    val iconColor = if (isSelected) Primary else TextSecondary

                    Box(
                        modifier = Modifier
                            .weight(1f)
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
                
                // Rellenar espacios vacíos si la última fila no está completa
                if (rowZones.size < columns) {
                    repeat(columns - rowZones.size) {
                        Spacer(modifier = Modifier.weight(1f))
                    }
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
                focusedBorderColor = Primary,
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
            modifier = Modifier.background(androidx.compose.ui.graphics.Color.White)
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
